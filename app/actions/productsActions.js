"use server";

import { getServerSession } from "next-auth";
import { Brand } from "@/models/Brand";
import connectToDatabase from "@/lib/connectToDb";
import { Size } from "@/models/Size";
import { revalidatePath, revalidateTag } from "next/cache";
import { Product } from "@/models/Product";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { Color } from "@/models/Color";
import { Tag } from "@/models/Tags";
import mongoose from "mongoose";
import { Variant } from "@/models/Variant";
import redis from "@/lib/redis";
import { Category } from "@/models/Category";
import { UserInterface } from "@/models/UserInterface";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";
import resetCache from './../../lib/resetCashe';

export async function getProductsBySlug(slug, cache = true) {
  if (!slug) {
    return {
      success: false,
      message: "Invalid product slug",
    };
  }

  let cacheKey;
  if (cache) {
    cacheKey = `product:${slug}`;
    try {
      const cachedData = await redis.get(cacheKey);
      console.log("cached data", cachedData);

      if (cachedData) {
        return {
          success: true,
          message: "from cache data",
          data: cachedData,
        };
      }
    } catch (error) {
      console.error("Redis cache read error:", error);
    }
  }

  try {
    await connectToDatabase();

    const product = await Product.findOne({ slug })
      .populate([
        {
          path: "variants",
          model: Variant,
          populate: [
            { path: "color", model: Color, select: "title hex" },
            { path: "size", model: Size, select: "-__v" },
          ],
          select: "-_id -__v -createdAt -updatedAt",
        },
        { path: "tags", model: Tag, select: "-__v" },
        { path: "brand", model: Brand, select: "-__v" },
        { path: "categoryId", model: Category, select: "-__v -createdAt" },
      ])
      .select("-__v -createdAt -updatedAt -code -approved")
      .lean();

    if (!product) {
      throw new Error("Product not found");
    }

    if (cache) {
      try {
        await redis.setex(cacheKey, 300, product);
        await redis.sadd("cache:productBySlug:keys", cacheKey);
      } catch (error) {
        console.error("Redis cache write error:", error);
      }
    }

    return {
      success: true,
      message: "Product found",
      data: product,
    };
  } catch (error) {
    console.error("Error fetching product:", error);
    return {
      success: false,
      message: error.message || "Failed to fetch product",
    };
  }
}

export async function addProduct(product) {
  const userSession = await getServerSession(authOptions);
  if (!userSession || userSession.user.role !== "admin") {
    throw new Error("Failed to create product");
  }

  await connectToDatabase();

  let dataToProduct;
  let dataToVariants;

  if (product?.variants?.length > 0) {
    dataToProduct = { ...product, variants: [] };
    dataToVariants = product.variants.map(variant => ({
      ...variant,
      productId: null,
    }));
  } else {
    dataToProduct = product;
    dataToVariants = [];
  }


  const dbSession = await mongoose.startSession();
  dbSession.startTransaction();

  try {
    console.log("😶‍🌫️😶‍🌫️SSS", dataToProduct);
    const newProduct = await Product.create([dataToProduct], { session: dbSession });

    console.log("products🤩", newProduct);

    if (!newProduct || !newProduct[0]) throw new Error("Failed to create product");

    const productId = newProduct[0]._id;

    const enrichedVariants = dataToVariants.map(v => ({ ...v, productId }));
    if (enrichedVariants.length > 0) {
      const newVariants = await Variant.insertMany(enrichedVariants, { session: dbSession });
      console.log("newVariants😏", newProduct);

      if (!newVariants) throw new Error("Failed to create variants");
    }

    await dbSession.commitTransaction();
    revalidateTag("product");

    return {
      success: true,
      message: "Product saved successfully",
    };
  } catch (err) {
    await dbSession.abortTransaction();
    console.error("Transaction error:", err.message);
    return {
      success: false,
      message: err.message || "Something went wrong",
    };
  } finally {
    await dbSession.endSession();
  }
}

export async function editProduct({ product, id }) {
  console.log("product🤬", product);


  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return false;
  }

  await connectToDatabase();
  const dbSession = await mongoose.startSession();
  dbSession.startTransaction();

  console.log("hgfhkjlj", product);

  try {

    if (id && Object.keys(product).length > 0) {
      const { removedVariants = [], ...productData } = product;
      const res = await Product.updateOne({ _id: id }, productData, { session: dbSession });

      if (!res.acknowledged) {
        throw new Error("Failed to update product");
      }

      if (productData.variants && productData.variants.length > 0) {
        const operations = productData.variants.map(v => {
          if (v._id) {
            // موجود → نعمل تحديث
            return {
              updateOne: {
                filter: { _id: v._id },
                update: { $set: v }
              }
            };
          } else {
            // جديد → نعمل إضافة
            return {
              insertOne: {
                document: {
                  ...v,
                  productId: id // لو محتاج تربطه بالمنتج
                }
              }
            };
          }
        });

        if (removedVariants.length > 0) {
          for (const variantId of removedVariants) {
            operations.push({
              deleteOne: {
                filter: { _id: variantId }
              }
            });
          }
        }

        console.log("Bulk write operations:", operations);

        const updatedVariants = await Variant.bulkWrite(operations, { session: dbSession });
        console.log("Bulk write updatedVariants:", updatedVariants);


        if (!updatedVariants) {
          throw new Error("Failed to update variants");
        }
      }

      revalidateTag("product");
      await dbSession.commitTransaction();

      await resetCache("cache:productBySlug:keys");
      await resetCache("cache:cart:keys");
      await resetCache("cache:productsLite:keys");

      return {
        success: true,
        message: "Product saved successfully",
      };
    } else {
      await dbSession.abortTransaction();
      return {
        success: false,
        message: "No product data provided",
      };
    }

  } catch (error) {
    console.error("Error in editProduct:", error);
    await dbSession.abortTransaction();
    return {
      success: false,
      message: error.message || "Failed to edit product",
    };
  } finally {
    await dbSession.endSession();
  }
}

export async function deleteProduct(id) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") {
    return false;
  }

  await connectToDatabase();
  const dbSession = await mongoose.startSession();
  dbSession.startTransaction();

  try {
    if (id) {
      const res = await Product.findByIdAndDelete(id, { session: dbSession });

      console.log("res 🎨", res);

      if (!res || !res?.id) {
        return false;
      }

      await Variant.deleteMany({ productId: id }, { session: dbSession });

      if (res?.images?.length > 0) {
        const imgs = res?.images.map(i => i.cloudId);
        const deleteRes = await deleteMultipleFromStorage(imgs);
        if (!deleteRes) {
          console.log("Error in deleteMultipleFromStorage");
          throw new Error("Error in deleteMultipleFromStorage");
        }
      }

      await dbSession.commitTransaction();

      revalidateTag("product");

      return {
        success: true,
        message: "Product deleted successfully",
      };
    } else {
      return {
        success: false,
        message: "Product not found",
      };
    }
  } catch (error) {
    console.error("Error in deleteProduct:", error);
    await dbSession.abortTransaction();
    return {
      success: false,
      message: error.message || "Failed to delete product",
    };
  } finally {
    await dbSession.endSession();

  }
}

export async function addRateToProduct({ id, rating, fingerprint }) {
  // Connect to MongoDB
  await connectToDatabase();

  if (!id) throw new Error("Product ID is required");

  const product = await Product.findById(id);

  if (!product) throw new Error("Product not found");

  const existingRating = product.ratings.find(
    (r) => r.fingerprint === fingerprint
  );
  if (existingRating) {
    throw new Error("You have already rated this product");
  }

  product.ratings.push({ rating, fingerprint });

  product.averageRating = product.calculateAverageRating();

  try {
    await product.save();

    return product?._id.toString();
  } catch (err) {
    throw new Error(err.message ?? "Failed to save the product");
  }
}

export async function unapprovedProduct(id, state) {
  await connectToDatabase();

  if (id) {
    const res = await Product.updateOne({ _id: id }, { approved: state });

    if (!res.acknowledged) {
      return false;
    }

    revalidateTag("product");
    await resetCache("cache:productsLite:keys");
    await resetCache("cache:products:keys");

    return true;
  } else {
    return false;
  }
}

// category sizes
export async function saveSizes(sizes) {
  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    await connectToDatabase();

    const res = await Size.create(sizes);

    if (!res) {
      return {
        success: false,
        message: "Error saving sizes",
      };
    }

    return {
      success: true,
      message: "Sizes saved successfully",
    };
  } else {
    return {
      success: false,
      message: "you are unauthorized",
    };
  }
}

export async function removeSizes(data) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Size.deleteOne({
      _id: data.id,
      productId: data.productId,
    });

    if (!res) {
      return {
        success: false,
        message: "Error deleting sizes",
      };
    }

    return {
      success: true,
      message: "Sizes deleted successfully",
    };
  } else {
    return {
      success: false,
      message: "you are logged in",
    };
  }
}

// category brands
export async function saveBrands(brands) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Brand.create(brands);

    if (!res) {
      return {
        success: false,
        message: "Error saving brands",
      };
    }

    return {
      success: true,
      message: "Brands saved successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

export async function deleteBrands(data) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Brand.findOneAndDelete({
      _id: data.id,
    });

    if (!res) {
      return {
        success: false,
        message: "Error deleting brand",
      };
    }

    if (res.thumbnail) {
      const deleteRes = await deleteMultipleFromStorage([res?.thumbnail?.cloudId]);

      if (!deleteRes) {
        console.log("Error in deleteMultipleFromStorage");
        throw new Error("Error in deleteMultipleFromStorage");
      }
    }

    return {
      success: true,
      message: "Brand deleted successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

// category colors
export async function saveColors(colors) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Color.create(colors);

    if (!res) {
      return {
        success: false,
        message: "Error saving colors",
      };
    }

    return {
      success: true,
      message: "Colors saved successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

export async function deleteColors(data) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Color.deleteOne({
      _id: data.id,
    });

    if (!res || res.deletedCount === 0) {
      return {
        success: false,
        message: "Error deleting color",
      };
    }

    return {
      success: true,
      message: "Color deleted successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

// category tags
export async function saveTags(tag) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Tag.create(tag);

    if (!res) {
      return {
        success: false,
        message: "Error saving tags",
      };
    }

    return {
      success: true,
      message: "Colors saved successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

export async function deleteTags(id) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await Tag.deleteOne({
      _id: id,
    });

    if (!res || res.deletedCount === 0) {
      return {
        success: false,
        message: "Error deleting tag",
      };
    }

    return {
      success: true,
      message: "Tag deleted successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

// UI actions

export async function getAllUi() {
  await connectToDatabase();

  try {
    const res = await UserInterface.findOne({}, "-__v").lean();
    console.log("res🎨", res);

    if (!res) {
      return {
        success: false,
        message: "Error getting ui",
      };
    }

    return {
      success: true,
      message: "UI fetched successfully",
      data: res
    }

  } catch (error) {
    return {
      success: false,
      message: "Error getting ui",
    };
  }
}

export async function saveUiGallery(gallery) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await UserInterface.updateOne({}, { $set: { carouselSection: gallery } }, { upsert: true });

    if (!res) {
      return {
        success: false,
        message: "Error saving carousel section",
      };
    }

    revalidatePath('/');

    return {
      success: true,
      message: "Carousel section saved successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

export async function saveUiCatSection(categories) {
  await connectToDatabase();

  const session = await getServerSession(authOptions);
  if (session || session.user.role === "admin") {
    const res = await UserInterface.updateOne({}, { $set: { categoriesSection: categories } }, { upsert: true });

    if (!res) {
      return {
        success: false,
        message: "Error saving carousel section",
      };
    }

    revalidatePath('/');

    return {
      success: true,
      message: "Carousel section saved successfully",
    };
  } else {
    return {
      success: false,
      message: "You are unauthorized",
    };
  }
}

export async function saveUiBanners(banners) {
  "use server";

  try {
    // 1. التحقق من البيانات المرسلة
    if (!banners || typeof banners !== 'object') {
      return {
        success: false,
        message: "Invalid banners data provided",
      };
    }

    await connectToDatabase();


    const session = await getServerSession(authOptions);

    if (!session) {
      return {
        success: false,
        message: "Authentication required",
      };
    }

    if (session.user.role !== "admin") {
      return {
        success: false,
        message: "Admin access required",
      };
    }

    const result = await UserInterface.updateOne(
      {},
      {
        $set: {
          bannersSection: banners,
          updatedAt: new Date(),
          updatedBy: session.user.id
        }
      },
      { upsert: true }
    );


    if (!result.acknowledged) {
      return {
        success: false,
        message: "Database operation failed",
      };
    }


    revalidatePath('/');

    return {
      success: true,
      message: "Banner section saved successfully",
      data: {
        modifiedCount: result.modifiedCount,
        upsertedId: result.upsertedId,
      }
    };

  } catch (error) {
    console.error('Error saving UI banners:', error);

    return {
      success: false,
      message: "Internal server error",
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message
      })
    };
  }
}


// site map
export async function getAllProductsMap() {

  try {
    await connectToDatabase();

    const res = await Product.find({}, { slug: 1, _id: 0, createdAt: 1, updatedAt: 1 }).lean();

    if (!res || res.length === 0) {
      return {
        success: false,
        message: "No products found",
      };
    }

    return {
      success: true,
      message: "Products fetched successfully",
      data: res
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Error getting products",
    };
  }

}

export async function getAllCategoriesMap() {

  try {
    await connectToDatabase();

    const res = await Category.find({}, { parent: 1, _id: 1, name: 1, createdAt: 1, updatedAt: 1 }).lean();

    if (!res || res.length === 0) {
      return {
        success: false,
        message: "No categories found",
      };
    }

    return {
      success: true,
      message: "Categories fetched successfully",
      data: res
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Error getting categories",
    };
  }

}

export async function getAllBrandsMap() {

  try {
    await connectToDatabase();

    const res = await Brand.find({}, { title: 1, _id: 1, createdAt: 1, updatedAt: 1 }).lean();

    if (!res || res.length === 0) {
      return {
        success: false,
        message: "No brands found",
      };
    }

    return {
      success: true,
      message: "Brands fetched successfully",
      data: res
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Error getting brands",
    };
  }

}