import validator from "validator";
import connectToDatabase from "@/lib/connectToDb";
import { Product } from "@/models/Product";
import mongoose from "mongoose";
import redis from "@/lib/redis";
import { createHash } from 'crypto';

// Constants for better maintainability
const CACHE_TTL = 300; // 5 minutes
const FILTERS_CACHE_TTL = 600; // 10 minutes for sticky filters
const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 10;
const MAX_PAGE = 10000;
const MAX_CACHE_KEYS = 500;
const CACHE_CLEANUP_THRESHOLD = 450; // تنظيف الكاش عند الوصول لهذا الرقم

// Advanced cache management with LRU-like behavior using sorted sets
const manageCacheKeys = async (newCacheKey) => {
  try {
    const now = Date.now();
    const cacheKeysSet = "cache:products:keys:sorted";
    
    // أضف المفتاح الجديد مع timestamp
    await redis.zadd(cacheKeysSet, now, newCacheKey);
    
    // احصل على عدد المفاتيح
    const currentSize = await redis.zcard(cacheKeysSet);
    
    // إذا تجاوز العتبة، احذف الأقدم
    if (currentSize > CACHE_CLEANUP_THRESHOLD) {
      // احصل على أقدم 50 مفتاح
      const oldestKeys = await redis.zrange(cacheKeysSet, 0, 49);
      
      if (oldestKeys.length > 0) {
        // احذف المفاتيح من الكاش
        const pipeline = redis.pipeline();
        oldestKeys.forEach(key => {
          pipeline.del(key);
        });
        // احذف المفاتيح من الـ sorted set
        pipeline.zrem(cacheKeysSet, ...oldestKeys);
        await pipeline.exec();
        
        console.log(`Cleaned up ${oldestKeys.length} old cache keys`);
      }
    }
  } catch (error) {
    console.error("Cache management error:", error);
  }
};

// Validation helpers
const validateAndSanitizeParams = (url) => {
  const page = Math.min(
    Math.max(
      parseInt(validator.toInt(url.searchParams.get("page") || "1"), 10),
      1
    ),
    MAX_PAGE
  );

  const limit = Math.min(
    Math.max(
      parseInt(validator.toInt(url.searchParams.get("limit") || "10"), 10),
      1
    ),
    MAX_LIMIT
  );

  const search = validator
    .escape(validator.trim(url.searchParams.get("search") || ""))
    .substring(0, 100);
  const sort = validator.escape(url.searchParams.get("sort") || "newest");

  let filtersData = {};
  try {
    const filtersParam = url.searchParams.get("filters");
    if (filtersParam) {
      filtersData = JSON.parse(filtersParam);
      if (typeof filtersData !== "object" || Array.isArray(filtersData)) {
        filtersData = {};
      }
    }
  } catch (error) {
    console.warn("Invalid filters parameter:", error.message);
    filtersData = {};
  }

  const newFilters = {
    ...filtersData,
    maxPrice: isNaN(parseInt(filtersData?.maxPrice))
      ? Infinity
      : Math.max(0, parseInt(filtersData?.maxPrice)),
    minPrice: isNaN(Number(filtersData?.minPrice))
      ? 0
      : Math.max(0, Number(filtersData?.minPrice)),
  };

  return { page, limit, search, sort, newFilters };
};

// Validate ObjectId safely
const validateObjectId = (id) => {
  if (!id || typeof id !== "string") return null;
  try {
    return mongoose.Types.ObjectId.isValid(id)
      ? new mongoose.Types.ObjectId(id)
      : null;
  } catch {
    return null;
  }
};

// Validate array of ObjectIds
const validateObjectIdArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr.map(validateObjectId).filter(Boolean).slice(0, 50);
};

// Generate cache key for sticky filters - محسن
const generateStickyFiltersCacheKey = (params) => {
  const { search, newFilters } = params;
  const {
    brandId = "",
    category = "",
    subCategory = "",
    tags = [],
    minPrice = 0,
    maxPrice = Infinity,
  } = newFilters ?? {};

  // ترتيب الـ tags للحصول على نفس الـ key بغض النظر عن الترتيب
  const sortedTags = Array.isArray(tags) ? [...tags].sort() : [];

  const keyData = {
    s: search || "", // اختصار للتوفير في الحجم
    b: brandId,
    c: category,
    sc: subCategory,
    t: sortedTags,
    min: minPrice,
    max: maxPrice === Infinity ? "inf" : maxPrice,
  };

  // استخدام hash بدل base64 للحصول على keys أقصر وأسرع
  const keyString = JSON.stringify(keyData);
  const hash = createHash('md5').update(keyString).digest('hex').substring(0, 16);

  return `sf:${hash}`; // sticky_filters اختصار
};

// محسن sticky filters
const getStickyFilters = async (params) => {
  const cacheKey = generateStickyFiltersCacheKey(params);

  // Try cache first
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      return typeof cached === "string" ? JSON.parse(cached) : cached;
    }
  } catch (error) {
    console.error("Redis sticky filters read error:", error);
  }

  const { search, newFilters } = params;
  const {
    brandId = "",
    category = "",
    subCategory = "",
    tags = [],
    minPrice = 0,
    maxPrice = Infinity,
  } = newFilters ?? {};

  const validBrandId = validateObjectId(brandId);
  const validCategoryId = validateObjectId(category);
  const validSubCategoryId = validateObjectId(subCategory);
  const validTags = validateObjectIdArray(tags);
  const validMinPrice = Math.max(0, Math.min(minPrice, 1000000));
  const validMaxPrice = Math.max(validMinPrice, Math.min(maxPrice, 1000000));

  const baseMatch = {
    approved: true,
    deletedAt: { $exists: false },
    status: { $ne: "deleted" },
  };

  if (validBrandId) baseMatch.brand = validBrandId;
  if (validCategoryId) baseMatch.categoryId = validCategoryId;
  if (validSubCategoryId) baseMatch.subCategoryId = validSubCategoryId;
  if (validTags.length > 0) baseMatch.tags = { $in: validTags };
  if (validMinPrice > 0 || validMaxPrice < Infinity) {
    baseMatch.price = {
      $gte: validMinPrice,
      $lte: validMaxPrice,
      $type: "number",
    };
  }

  if (search && search.length > 0) {
    try {
      const searchRegex = new RegExp(validator.escape(search), "i");
      baseMatch.$or = [
        { title: { $regex: searchRegex } },
        { desc: { $regex: searchRegex } },
        { code: { $regex: searchRegex } },
      ];
    } catch (regexError) {
      console.warn("Invalid regex pattern for sticky filters:", search);
    }
  }

  try {
    // محسن aggregation pipeline - REMOVED $hint
    const pipeline = [
      { $match: baseMatch },

      // جلب المتغيرات المتوفرة
      {
        $lookup: {
          from: "variants",
          let: { productId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$productId", "$$productId"] },
                deletedAt: { $exists: false },
                status: { $ne: "deleted" },
                quantity: { $gt: 0 },
              },
            },
            { $project: { color: 1, size: 1 } },
            { $limit: 100 }, // حد أقصى للـ variants لكل منتج
          ],
          as: "activeVariants",
        },
      },

      // تحسين الـ group stage
      {
        $group: {
          _id: null,
          productBrands: { $addToSet: "$brand" },
          productTags: { $addToSet: "$tags" },
          variantColors: {
            $push: {
              $cond: [
                { $gt: [{ $size: "$activeVariants" }, 0] },
                "$activeVariants.color",
                []
              ]
            }
          },
          variantSizes: {
            $push: {
              $cond: [
                { $gt: [{ $size: "$activeVariants" }, 0] },
                "$activeVariants.size",
                []
              ]
            }
          },
        },
      },

      {
        $project: {
          brands: {
            $filter: {
              input: "$productBrands",
              cond: { $ne: ["$$this", null] },
            },
          },
          tags: {
            $reduce: {
              input: "$productTags",
              initialValue: [],
              in: {
                $setUnion: [
                  "$$value",
                  {
                    $cond: [
                      { $isArray: "$$this" },
                      "$$this",
                      []
                    ]
                  }
                ]
              },
            },
          },
          colors: {
            $reduce: {
              input: "$variantColors",
              initialValue: [],
              in: {
                $setUnion: [
                  "$$value",
                  {
                    $cond: [
                      { $isArray: "$$this" },
                      "$$this",
                      []
                    ]
                  }
                ]
              },
            },
          },
          sizes: {
            $reduce: {
              input: "$variantSizes",
              initialValue: [],
              in: {
                $setUnion: [
                  "$$value",
                  {
                    $cond: [
                      { $isArray: "$$this" },
                      "$$this",
                      []
                    ]
                  }
                ]
              },
            },
          },
        },
      },
    ];

    const aggregationResult = await Product.aggregate(pipeline).allowDiskUse(true);

    if (!aggregationResult[0]) {
      const emptyResult = { colors: [], sizes: [], brands: [], tags: [] };
      
      try {
        await redis.setex(cacheKey, 60, JSON.stringify(emptyResult));
      } catch (error) {
        console.error("Redis sticky filters cache write error:", error);
      }

      return emptyResult;
    }

    const { colors = [], sizes = [], brands = [], tags = [] } = aggregationResult[0];

    // تحسين الاستعلامات المتوازية مع batch processing
    const batchSize = 100;
    
    const processInBatches = async (ids, collectionName, projection) => {
      if (!ids.length) return [];
      
      const batches = [];
      for (let i = 0; i < ids.length; i += batchSize) {
        batches.push(ids.slice(i, i + batchSize));
      }
      
      const results = await Promise.allSettled(
        batches.map(batch =>
          mongoose.connection.db
            .collection(collectionName)
            .find(
              {
                _id: { $in: batch },
                status: { $ne: "deleted" },
                deletedAt: { $exists: false },
              },
              { projection }
            )
            .toArray()
        )
      );
      
      return results
        .filter(result => result.status === "fulfilled")
        .flatMap(result => result.value);
    };

    const [colorsInfo, sizesInfo, brandsInfo, tagsInfo] = await Promise.allSettled([
      processInBatches(colors, "colors", { title: 1, hex: 1 }),
      processInBatches(sizes, "sizes", { title: 1, desc: 1 }),
      processInBatches(brands, "brands", { title: 1, thumbnail: 1 }),
      processInBatches(tags, "tags", { title: 1, slug: 1 }),
    ]);

    const result = {
      colors: colorsInfo.status === "fulfilled" ? colorsInfo.value : [],
      sizes: sizesInfo.status === "fulfilled" ? sizesInfo.value : [],
      brands: brandsInfo.status === "fulfilled" ? brandsInfo.value : [],
      tags: tagsInfo.status === "fulfilled" ? tagsInfo.value : [],
    };

    // Cache the result مع compression
    try {
      const dataToCache = JSON.stringify(result);
      await redis.setex(cacheKey, FILTERS_CACHE_TTL, dataToCache);
    } catch (error) {
      console.error("Redis sticky filters cache write error:", error);
    }

    return result;
  } catch (error) {
    console.error("Sticky filters query error:", error);
    return { colors: [], sizes: [], brands: [], tags: [] };
  }
};

// تحسين الـ main pipeline - REMOVED $hint operators
const buildOptimizedPipeline = (params) => {
  const {
    baseMatch,
    validColorId,
    validSizeId,
    validSort,
    skip,
    limit
  } = params;

  const pipeline = [];
  pipeline.push({ $match: baseMatch });

  // REMOVED: $hint stage completely as it's not supported in Atlas

  // Color/Size filtering مع تحسين
  if (validColorId || validSizeId) {
    pipeline.push({
      $lookup: {
        from: "variants",
        let: { productId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$productId", "$$productId"] },
              deletedAt: { $exists: false },
              status: { $ne: "deleted" },
              quantity: { $gt: 0 },
              ...(validColorId && { color: validColorId }),
              ...(validSizeId && { size: validSizeId }),
            },
          },
          { $limit: 1 },
          { $project: { _id: 1 } },
        ],
        as: "matchingVariants",
      },
    });

    pipeline.push({ $match: { "matchingVariants.0": { $exists: true } } });
    pipeline.push({ $project: { matchingVariants: 0 } });
  }

  // تحسين الـ facet
  pipeline.push({
    $facet: {
      data: [
        { $sort: validSort },
        { $skip: skip },
        { $limit: limit },

        // Optimized lookups
        {
          $lookup: {
            from: "categories",
            localField: "categoryId",
            foreignField: "_id",
            as: "categoryId",
            pipeline: [
              {
                $match: {
                  status: { $ne: "deleted" },
                  deletedAt: { $exists: false },
                },
              },
              { $project: { name: 1, slug: 1 } },
            ],
          },
        },
        { $unwind: { path: "$categoryId", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "categories",
            localField: "subCategoryId",
            foreignField: "_id",
            as: "subCategoryId",
            pipeline: [
              {
                $match: {
                  status: { $ne: "deleted" },
                  deletedAt: { $exists: false },
                },
              },
              { $project: { name: 1, slug: 1 } },
            ],
          },
        },
        { $unwind: { path: "$subCategoryId", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "brands",
            localField: "brand",
            foreignField: "_id",
            as: "brand",
            pipeline: [
              {
                $match: {
                  status: { $ne: "deleted" },
                  deletedAt: { $exists: false },
                },
              },
              { $project: { title: 1, thumbnail: 1 } },
            ],
          },
        },
        { $unwind: { path: "$brand", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "tags",
            localField: "tags",
            foreignField: "_id",
            as: "tags",
            pipeline: [
              {
                $match: {
                  status: { $ne: "deleted" },
                  deletedAt: { $exists: false },
                },
              },
              { $project: { title: 1, slug: 1 } },
            ],
          },
        },

        // محسن variants lookup
        {
          $lookup: {
            from: "variants",
            let: { productId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$productId", "$$productId"] },
                  deletedAt: { $exists: false },
                  status: { $ne: "deleted" },
                  quantity: { $gt: 0 },
                },
              },
              { $limit: 50 }, // حد أقصى للـ variants
              {
                $lookup: {
                  from: "colors",
                  localField: "color",
                  foreignField: "_id",
                  as: "color",
                  pipeline: [
                    {
                      $match: {
                        status: { $ne: "deleted" },
                        deletedAt: { $exists: false },
                      },
                    },
                    { $project: { title: 1, hex: 1 } },
                  ],
                },
              },
              { $unwind: { path: "$color", preserveNullAndEmptyArrays: true } },
              {
                $lookup: {
                  from: "sizes",
                  localField: "size",
                  foreignField: "_id",
                  as: "size",
                  pipeline: [
                    {
                      $match: {
                        status: { $ne: "deleted" },
                        deletedAt: { $exists: false },
                      },
                    },
                    { $project: { title: 1, desc: 1 } },
                  ],
                },
              },
              { $unwind: { path: "$size", preserveNullAndEmptyArrays: true } },
            ],
            as: "variants",
          },
        },

        {
          $addFields: {
            totalVariants: { $size: "$variants" },
            availableVariants: {
              $size: {
                $filter: {
                  input: "$variants",
                  cond: { $gt: ["$$this.quantity", 0] },
                },
              },
            },
          },
        },
      ],
      totalCount: [{ $count: "count" }],
    },
  });

  return pipeline;
};

export async function GET(req) {
  try {
    await connectToDatabase();
  } catch (error) {
    console.error("Database connection error:", error);
    return new Response(
      JSON.stringify({
        message: "Database connection failed",
        error: process.env.NODE_ENV === "development" ? error.message : "Internal server error",
      }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const url = new URL(req.url);
  
  // تحسين الـ cache key
  const searchParams = url.searchParams;
  const cacheKeyData = {
    p: searchParams.get("page") || "1",
    l: searchParams.get("limit") || "10",
    s: searchParams.get("search") || "",
    so: searchParams.get("sort") || "newest",
    f: searchParams.get("filters") || "",
  };
  
  const cacheKeyString = JSON.stringify(cacheKeyData);
  const cacheKeyHash = require('crypto').createHash('md5').update(cacheKeyString).digest('hex').substring(0, 20);
  const cacheKey = `p:${cacheKeyHash}`; // products اختصار

  // Try cache first
  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      const parsed = typeof cachedData === "string" ? JSON.parse(cachedData) : cachedData;
      return new Response(
        JSON.stringify({
          ...parsed,
          message: "from cache data",
          timestamp: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "X-Cache": "HIT",
            "Cache-Control": `public, max-age=${CACHE_TTL}`,
          },
        }
      );
    }
  } catch (error) {
    console.error("Redis cache read error:", error);
  }

  const { page, limit, search, sort, newFilters } = validateAndSanitizeParams(url);
  const skip = (page - 1) * limit;

  const {
    colorId = "",
    sizeId = "",
    tags = [],
    minPrice = 0,
    maxPrice = Infinity,
    brandId = "",
    category = "",
    subCategory = "",
  } = newFilters ?? {};

  const validBrandId = validateObjectId(brandId);
  const validCategoryId = validateObjectId(category);
  const validSubCategoryId = validateObjectId(subCategory);
  const validColorId = validateObjectId(colorId);
  const validSizeId = validateObjectId(sizeId);
  const validTags = validateObjectIdArray(tags);
  const validMinPrice = Math.max(0, Math.min(minPrice, 1000000));
  const validMaxPrice = Math.max(validMinPrice, Math.min(maxPrice, 1000000));

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    highPrice: { price: -1 },
    lowPrice: { price: 1 },
    mostViewed: { views: -1 },
    lessViewed: { views: 1 },
  };

  const validSort = sortOptions[sort] || sortOptions.newest;

  const buildInitialMatch = () => {
    const initialMatch = {
      approved: true,
      deletedAt: { $exists: false },
      status: { $ne: "deleted" },
    };

    if (validBrandId) initialMatch.brand = validBrandId;
    if (validCategoryId) initialMatch.categoryId = validCategoryId;
    if (validSubCategoryId) initialMatch.subCategoryId = validSubCategoryId;
    if (validTags.length > 0) initialMatch.tags = { $in: validTags };

    if (validMinPrice > 0 || validMaxPrice < Infinity) {
      initialMatch.price = {
        $gte: validMinPrice,
        $lte: validMaxPrice,
        $type: "number",
      };
    }

    if (search && search.length > 0) {
      try {
        const searchRegex = new RegExp(validator.escape(search), "i");
        initialMatch.$or = [
          { title: { $regex: searchRegex } },
          { desc: { $regex: searchRegex } },
          { code: { $regex: searchRegex } },
        ];
      } catch (regexError) {
        console.warn("Invalid regex pattern for search:", search);
      }
    }

    return initialMatch;
  };

  try {
    const baseMatch = buildInitialMatch();
    
    // تشغيل الاستعلامات بالتوازي
    const [mainResults, stickyFilters] = await Promise.allSettled([
      Product.aggregate(
        buildOptimizedPipeline({
          baseMatch,
          validColorId,
          validSizeId,
          validSort,
          skip,
          limit,
        })
      ).allowDiskUse(true),
      getStickyFilters({ search, newFilters }),
    ]);

    if (mainResults.status === "rejected") {
      throw new Error(`Main query failed: ${mainResults.reason?.message}`);
    }

    const data = mainResults.value[0]?.data || [];
    const totalProducts = mainResults.value[0]?.totalCount[0]?.count || 0;
    const totalPages = Math.ceil(totalProducts / limit);

    console.log("Query results:", data);

    const availableFilters =
      stickyFilters.status === "fulfilled"
        ? stickyFilters.value
        : { colors: [], sizes: [], brands: [], tags: [] };

    const responsePayload = {
      message: "Success",
      data,
      filters: availableFilters,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        limit,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      meta: {
        searchQuery: search || null,
        sortBy: sort,
        appliedFilters: {
          brandId: validBrandId ? brandId : null,
          categoryId: validCategoryId ? category : null,
          subCategoryId: validSubCategoryId ? subCategory : null,
          colorId: validColorId ? colorId : null,
          sizeId: validSizeId ? sizeId : null,
          priceRange:
            validMinPrice > 0 || validMaxPrice < Infinity
              ? { min: validMinPrice, max: validMaxPrice }
              : null,
          tags: validTags.length > 0 ? tags : null,
        },
        timestamp: new Date().toISOString(),
        filtersStatus: {
          hasProducts: totalProducts > 0,
          hasVariants: data.some(product => product.variants && product.variants.length > 0),
          filtersSource: stickyFilters.status === "fulfilled" ? "database" : "fallback",
        },
      },
    };

    // Cache management محسن
    try {
      await Promise.allSettled([
        manageCacheKeys(cacheKey),
        redis.setex(cacheKey, CACHE_TTL, JSON.stringify(responsePayload)),
        redis.sadd("cache:products:keys", cacheKey),
      ]);
    } catch (error) {
      console.error("Redis cache write error:", error);
    }

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "X-Cache": "MISS",
        "Cache-Control": `public, max-age=${CACHE_TTL}`,
        "X-Total-Count": totalProducts.toString(),
        "X-Page-Count": totalPages.toString(),
      },
    });
  } catch (error) {
    console.error("Database query error:", error);
    console.error("Query parameters:", {
      page,
      limit,
      search,
      sort,
      newFilters,
    });

    return new Response(
      JSON.stringify({
        message: "Error fetching products",
        error: process.env.NODE_ENV === "development" ? error.message : "Internal server error",
        requestId: Date.now().toString(36),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}