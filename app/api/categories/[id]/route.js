import connectToDatabase from "@/lib/connectToDb";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Variant } from "@/models/Variant";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import validator from "validator";

// Validation helpers
const validateObjectId = (id) => {
  if (!id || typeof id !== 'string') return false;
  return mongoose.Types.ObjectId.isValid(id);
};

const sanitizeInput = (input) => {
  if (!input || typeof input !== 'string') return '';
  return validator.escape(validator.trim(input));
};

export async function DELETE(_, { params }) {
  let dbSession = null;
  
  try {
    await connectToDatabase();
    
    const { id } = await params;
    
    // Validate ObjectId
    if (!validateObjectId(id)) {
      return NextResponse.json({ 
        error: "Invalid category ID format." 
      }, { status: 400 });
    }

    dbSession = await mongoose.startSession();
    dbSession.startTransaction();

    // Check if category exists and get its data
    const categoryToDelete = await Category.findById(id, null, { session: dbSession });
    
    if (!categoryToDelete) {
      await dbSession.abortTransaction();
      return NextResponse.json({ 
        error: "Category not found." 
      }, { status: 404 });
    }

    // Check for subcategories
    const hasSubcategories = await Category.countDocuments(
      { parent: id }, 
      { session: dbSession }
    );
    
    if (hasSubcategories > 0) {
      await dbSession.abortTransaction();
      return NextResponse.json({ 
        error: "Cannot delete category that has subcategories. Delete subcategories first." 
      }, { status: 409 });
    }

    // Find all products that will be affected
    const productsToDelete = await Product.find({
      $or: [
        { categoryId: id },
        { subCategoryId: id }
      ]
    }, 
    { _id: 1, images: 1 }, // Only get necessary fields
    { session: dbSession });

    const productIds = productsToDelete.map(doc => doc._id.toString());
    
    // Collect all images that need to be deleted from storage
    const allImages = [];
    productsToDelete.forEach(product => {
      if (product.images && Array.isArray(product.images)) {
        product.images.forEach(img => {
          if (img && img.cloudId) {
            allImages.push(img.cloudId);
          }
        });
      }
    });

    // Delete variants first (foreign key constraint)
    if (productIds.length > 0) {
      const variantDeleteResult = await Variant.deleteMany(
        { productId: { $in: productIds } }, 
        { session: dbSession }
      );
      
      console.log(`Deleted ${variantDeleteResult.deletedCount} variants`);
    }

    // Delete products
    let deletedProductsCount = 0;
    if (productIds.length > 0) {
      const productDeleteResult = await Product.deleteMany({
        $or: [
          { categoryId: id },
          { subCategoryId: id }
        ]
      }, { session: dbSession });
      
      deletedProductsCount = productDeleteResult.deletedCount;
      console.log(`Deleted ${deletedProductsCount} products`);
    }

    // Delete the category itself
    const deletedCategory = await Category.findByIdAndDelete(id, { 
      session: dbSession 
    });

    if (!deletedCategory) {
      throw new Error("Failed to delete category from database");
    }

    // Commit transaction before deleting from storage
    await dbSession.commitTransaction();
    // Delete images from storage (outside transaction)
    if (allImages.length > 0 || categoryToDelete?.thumbnail?.cloudId) {
      try {
        const toDelete = allImages ? allImages : [];
        
        await deleteMultipleFromStorage([...toDelete, categoryToDelete?.thumbnail?.cloudId]);
        console.log(`Deleted ${allImages.length} images from storage`);
      } catch (storageError) {
        console.error("Error deleting images from storage:", storageError);
        // Don't fail the whole operation if storage deletion fails
        // The database operation was successful
      }
    }
    await dbSession.endSession();
    dbSession = null;


    return NextResponse.json({ 
      success: true, 
      message: "Category deleted successfully",
      deleted: {
        category: deletedCategory,
        productsDeleted: deletedProductsCount,
        imagesDeleted: allImages.length
      }
    });

  } catch (error) {
    console.error("DELETE /api/categories/:id Error:", error);
    
    // Rollback transaction if it exists
    if (dbSession) {
      try {
        await dbSession.abortTransaction();
        await dbSession.endSession();
      } catch (sessionError) {
        console.error("Error ending session:", sessionError);
      }
    }

    return NextResponse.json({ 
      error: error.message || "Failed to delete category.",
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await connectToDatabase();

    const { id } = await params;
    
    // Validate ObjectId
    if (!validateObjectId(id)) {
      return NextResponse.json({ 
        error: "Invalid category ID format." 
      }, { status: 400 });
    }

    const body = await req.json();
    const { name, parent, thumbnail } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ 
        error: "Name and slug are required." 
      }, { status: 400 });
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name);

    if (!sanitizedName) {
      return NextResponse.json({ 
        error: "Name and slug cannot be empty." 
      }, { status: 400 });
    }

    // Validate parent if provided
    if (parent) {
      if (!validateObjectId(parent)) {
        return NextResponse.json({ 
          error: "Invalid parent category ID format." 
        }, { status: 400 });
      }

      // Check if parent exists
      const parentExists = await Category.findById(parent);
      if (!parentExists) {
        return NextResponse.json({ 
          error: "Parent category not found." 
        }, { status: 404 });
      }

      // Prevent circular reference (category cannot be its own parent)
      if (parent === id) {
        return NextResponse.json({ 
          error: "Category cannot be its own parent." 
        }, { status: 400 });
      }

      // Check for circular dependency (parent cannot be a child of this category)
      const wouldCreateCircular = await checkCircularDependency(parent, id);
      if (wouldCreateCircular) {
        return NextResponse.json({ 
          error: "This would create a circular dependency." 
        }, { status: 400 });
      }
    }

    // Check if category exists
    const existingCategory = await Category.findById(id);
    if (!existingCategory) {
      return NextResponse.json({ 
        error: "Category not found." 
      }, { status: 404 });
    }

    // Validate thumbnail if provided
    let validatedThumbnail = null;
    if (thumbnail) {
      if (typeof thumbnail === 'object' && thumbnail.url && thumbnail.cloudId) {
        // Validate URL format
        if (!validator.isURL(thumbnail.url)) {
          return NextResponse.json({ 
            error: "Invalid thumbnail URL format." 
          }, { status: 400 });
        }
        validatedThumbnail = {
          url: thumbnail.url,
          cloudId: sanitizeInput(thumbnail.cloudId)
        };
      } else {
        return NextResponse.json({ 
          error: "Thumbnail must have url and cloudId properties." 
        }, { status: 400 });
      }
    }

    // Update category
    const updated = await Category.findByIdAndUpdate(
      id,
      { 
        name: sanitizedName, 
        parent: parent || null, 
        thumbnail: validatedThumbnail,
        updatedAt: new Date()
      },
      { 
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return NextResponse.json({ 
        error: "Failed to update category." 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      data: updated
    });

  } catch (error) {
    console.error("PUT /api/categories/:id Error:", error);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      return NextResponse.json({ 
        error: "Category with this slug already exists." 
      }, { status: 409 });
    }

    if (error.name === 'ValidationError') {
      return NextResponse.json({ 
        error: "Validation failed: " + Object.values(error.errors).map(e => e.message).join(', ')
      }, { status: 400 });
    }

    return NextResponse.json({ 
      error: "Failed to update category.",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}

// Helper function to check for circular dependencies
async function checkCircularDependency(parentId, categoryId, visited = new Set()) {
  if (visited.has(parentId)) {
    return true; // Circular dependency detected
  }

  if (parentId === categoryId) {
    return true; // Direct circular reference
  }

  visited.add(parentId);

  const parent = await Category.findById(parentId, { parent: 1 });
  if (!parent || !parent.parent) {
    return false; // No more parents to check
  }

  return checkCircularDependency(parent.parent.toString(), categoryId, visited);
}