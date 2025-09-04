import validator from "validator";
import connectToDatabase from "@/lib/connectToDb";
import { Product } from "@/models/Product";
import mongoose from "mongoose";

export async function GET(req) {
  await connectToDatabase();

  const url = new URL(req.url);


  // Extract and sanitize parameters
  const page = Math.max(parseInt(validator.toInt(url.searchParams.get("page") || "1"), 10), 1);
  const limit = Math.max(parseInt(validator.toInt(url.searchParams.get("limit") || "10"), 10), 1);
  const search = validator.escape(url.searchParams.get("search") || "");
  const sort = validator.escape(url.searchParams.get("sort") || "newest");
  const filtersData = JSON.parse(url.searchParams.get("filters") || "{}");

  const newFilters = {
    ...filtersData,
    maxPrice: isNaN(parseInt(filtersData?.maxPrice)) ? Infinity : parseInt(filtersData?.maxPrice),
    minPrice: isNaN(Number(filtersData?.minPrice)) ? 0 : Number(filtersData?.minPrice),
  };
  const skip = (page - 1) * limit;


  // Destructure filters for cleaner access
  const {
    colorId = "",
    sizeId = "",
    tags = [],
    minPrice = 0,
    maxPrice = Infinity,
    brandId = "",
    category = "",
    subCategory = ""
  } = newFilters ?? {};

  console.log("searchd🤩", newFilters);

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    highPrice: { price: -1 },
    lowPrice: { price: 1 },
    mostViewed: { views: -1 },
    lessViewed: { views: 1 },
  };

  const pipeline = [];

  // =================================================================
  // STAGE 1: INITIAL MATCH (THE MOST IMPORTANT OPTIMIZATION)
  // Filter the main Product collection first to reduce the dataset size
  // for subsequent, more expensive operations like $lookup.
  // =================================================================
  const initialMatch = {
  };

  if (brandId) initialMatch.brand = new mongoose.Types.ObjectId(brandId);
  if (category) initialMatch.categoryId = new mongoose.Types.ObjectId(category);
  if (subCategory) initialMatch.subCategoryId = new mongoose.Types.ObjectId(subCategory);
  if (tags.length > 0) initialMatch.tags = { $in: tags.map(t => new mongoose.Types.ObjectId(t)) };
  if (minPrice > 0 || maxPrice < Infinity) {
    initialMatch.price = { $gte: minPrice, $lte: maxPrice };
  }
  if (search) {
    // Using $regex for partial matching, which is often more intuitive for users.
    // This is also more flexible than $text search and doesn't require a text index.
    const searchRegex = new RegExp(search, 'i'); // 'i' for case-insensitive
    initialMatch.$or = [
      { title: { $regex: searchRegex } },
      { desc: { $regex: searchRegex } },
      { code: { $regex: searchRegex } }
    ];
  }

  pipeline.push({ $match: initialMatch });


  // =================================================================
  // STAGE 2: FILTER BY VARIANTS (COLOR/SIZE) IF NEEDED
  // We must lookup variants before we can filter by their properties.
  // =================================================================
  if (colorId || sizeId) {
    // Lookup only the necessary fields from variants to filter
    pipeline.push({
      $lookup: {
        from: "variants",
        localField: "_id",
        foreignField: "productId",
        as: "variants_for_filter",
        pipeline: [{ $project: { color: 1, size: 1 } }]
      }
    });

    const variantMatch = {};
    if (colorId) variantMatch['variants_for_filter.color'] = new mongoose.Types.ObjectId(colorId);
    if (sizeId) variantMatch['variants_for_filter.size'] = new mongoose.Types.ObjectId(sizeId);

    pipeline.push({ $match: variantMatch });

    // We can remove the temporary variants field now
    pipeline.push({ $project: { variants_for_filter: 0 } });
  }


  // =================================================================
  // STAGE 3: FACET FOR PAGINATION AND AGGREGATED FILTERS
  // This allows us to get paginated data AND all available filters
  // for the *entire* query in a single database trip.
  // =================================================================
  pipeline.push({
    $facet: {
      // Branch A: Get the paginated data for the current page
      data: [
        { $sort: sortOptions[sort] },
        { $skip: skip },
        { $limit: limit },
        // Now, perform all lookups to populate the data for the final response
        { $lookup: { from: "categories", localField: "categoryId", foreignField: "_id", as: "categoryId", pipeline: [{ $project: { name: 1, slug: 1 } }] } },
        { $unwind: { path: "$categoryId", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "categories", localField: "subCategoryId", foreignField: "_id", as: "subCategoryId", pipeline: [{ $project: { name: 1, slug: 1 } }] } },
        { $unwind: { path: "$subCategoryId", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "brands", localField: "brand", foreignField: "_id", as: "brand", pipeline: [{ $project: { title: 1, thumbnail: 1 } }] } },
        { $unwind: { path: "$brand", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "tags", localField: "tags", foreignField: "_id", as: "tags", pipeline: [{ $project: { title: 1, slug: 1 } }] } },
        {
          $lookup: {
            from: "variants",
            localField: "_id",
            foreignField: "productId",
            as: "variants",
            pipeline: [
              { $lookup: { from: "colors", localField: "color", foreignField: "_id", as: "color", pipeline: [{ $project: { title: 1, hex: 1 } }] } },
              { $unwind: { path: "$color", preserveNullAndEmptyArrays: true } },
              { $lookup: { from: "sizes", localField: "size", foreignField: "_id", as: "size" } },
              { $unwind: { path: "$size", preserveNullAndEmptyArrays: true } }
            ]
          }
        }
      ],
      // Branch B: Get the total count of documents that match the query
      totalCount: [
        { $count: "count" }
      ],
      // Branch C: Aggregate all available filter options fr
      // om the entire matched result set
      // Replace the availableFilters branch with this:
      availableFilters: [
        { $lookup: { from: "variants", localField: "_id", foreignField: "productId", as: "variants" } },
        { $unwind: { path: "$variants", preserveNullAndEmptyArrays: true } }, // This is the key change

        // Color (only if variants exist)
        {
          $lookup: {
            from: "colors",
            localField: "variants.color",
            foreignField: "_id",
            as: "variants.color"
          }
        },
        { $unwind: { path: "$variants.color", preserveNullAndEmptyArrays: true } },

        // Size (only if variants exist)
        {
          $lookup: {
            from: "sizes",
            localField: "variants.size",
            foreignField: "_id",
            as: "variants.size"
          }
        },
        { $unwind: { path: "$variants.size", preserveNullAndEmptyArrays: true } },

        // Brand (this will now work for all products)
        { $lookup: { from: "brands", localField: "brand", foreignField: "_id", as: "brand" } },
        { $unwind: { path: "$brand", preserveNullAndEmptyArrays: true } },

        // Tags (this will now work for all products)
        { $lookup: { from: "tags", localField: "tags", foreignField: "_id", as: "tags" } },
        { $unwind: { path: "$tags", preserveNullAndEmptyArrays: true } },

        {
          $group: {
            _id: null,
            brands: { $addToSet: { $cond: [{ $ne: ["$brand", null] }, "$brand", "$$REMOVE"] } },
            colors: { $addToSet: { $cond: [{ $ne: ["$variants.color", null] }, "$variants.color", "$$REMOVE"] } },
            sizes: { $addToSet: { $cond: [{ $ne: ["$variants.size", null] }, "$variants.size", "$$REMOVE"] } },
            tags: { $addToSet: { $cond: [{ $ne: ["$tags", null] }, "$tags", "$$REMOVE"] } }
          }
        }
      ]
    }
  });


  const results = await Product.aggregate(pipeline);

  console.log("results🤷‍♀️", results[0]?.data);


  const data = results[0].data;
  const totalProducts = results[0].totalCount[0]?.count || 0;
  const totalPages = Math.ceil(totalProducts / limit);

  // Extract the aggregated filters, providing empty arrays as a fallback
  const filters = results[0].availableFilters[0] || { brands: [], colors: [] };

  const responsePayload = JSON.stringify({
    message: "Success",
    data,
    filters,
    pagination: { currentPage: page, totalPages, totalProducts, limit },
  });

  return new Response(responsePayload, {
    status: 200,
    headers: { "Content-Type": "application/json", "X-Cache": "MISS" },
  });
}