import validator from "validator";
import connectToDatabase from "@/lib/connectToDb";
import { Product } from "@/models/Product";
import { Brand } from "@/models/Brand";
import { Variant } from "@/models/Variant";
import redis from "@/lib/redis";

export async function GET(req) {
  await connectToDatabase();

  const url = new URL(req.url);

  const page = Math.max(
    parseInt(validator.toInt(url.searchParams.get("page") || "1"), 10),
    1
  );
  const limit = Math.max(
    parseInt(validator.toInt(url.searchParams.get("limit") || "10"), 10),
    1
  );
  const filter = JSON.parse(url.searchParams.get("filter") || "{}");
  const recommended = JSON.parse(url.searchParams.get("recommended") || "{}");
  const latestViewed = JSON.parse(url.searchParams.get("latestViewed") || "[]");

  // Generate cache key
  const cacheKey = `productsLite:${page}:${limit}:${JSON.stringify(filter)}:${JSON.stringify(recommended)}:${JSON.stringify(latestViewed)}`;

  // Try cache first
  try {
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      const parsed = typeof cachedData === "string" ? JSON.parse(cachedData) : cachedData;
      return new Response(JSON.stringify(parsed), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
  } catch (error) {
    console.error("Redis cache read error:", error);
  }

  const skip = (page - 1) * limit;

  const query = {
    approved: true,
  };

  const filters = {
    categoryId: filter.categoryId || null,
    subCategoryId: filter.subCategory || null,
    brandId: filter.brandId || null,
    hot: filter.hot || null,
  };

  console.log("bgjbjjh", filters);
  if (recommended) {
    const orConditions = [];
    if (recommended.categoryId)
      orConditions.push({ categoryId: recommended.categoryId });
    if (recommended.subCategoryId)
      orConditions.push({ subCategoryId: recommended.subCategoryId });
    if (recommended.brandId) orConditions.push({ brand: recommended.brandId });

    if (orConditions.length > 0) {
      query.$or = orConditions;
    }
  }

  if (latestViewed.length > 0) {
    query._id = { $in: latestViewed };
  }

  if (filter) {
    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        query[key] = filters[key];
      }
    });
  }

  const totalProducts = await Product.countDocuments();
  const data = await Product.find(query)
    .populate("brand", "title")
    .populate("variants")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const totalPages = Math.ceil(totalProducts / limit);

  const responseData = {
    message: "Success",
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      limit,
    },
  };

  // Cache the result for 5 minutes
  try {
    
    await redis.setex(cacheKey, 300, JSON.stringify(responseData));
    await redis.sadd("cache:productsLite:keys", cacheKey);
  } catch (error) {
    console.error("Redis cache write error:", error);
  }

  return new Response(JSON.stringify(responseData), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}