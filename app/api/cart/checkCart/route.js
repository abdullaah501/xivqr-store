// app/api/cart/check/route.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/connectToDb';
import { Product } from '@/models/Product';
import redis from '@/lib/redis';

export async function POST(request) {

  const { cart: { products } } = await request.json();
  const sortedIds = products
    .map(p => `${p.key}-${p.quantity || 0}-${p.color?._id || ""}-${p.size?._id || ""}-${p.price || 0}-${p.discount || 0}-${p.stock || 0}`)

    .sort() // ده بيرتبهم أبجدي
    .join("|"); // نجمعهم في string واحد
  console.log("Checking cart items 🤑", sortedIds);

  // Generate a unique cache key based on search params
  const cacheKey = `cart:${sortedIds}`;

  // Try to get from cache
  try {
    const cachedData = await redis.get(cacheKey);

    if (cachedData?.length > 0) {
      console.log("cached data👌", typeof cachedData);

      return new Response(JSON.stringify({ success: true, message: "from cache data", data: cachedData }), {
        status: 200,
        headers: { "Content-Type": "application/json", "X-Cache": "HIT" },
      });
    }
  } catch (error) {
    console.error("Redis cache read error:", error);
    // Continue without cache if Redis fails
  }



  try {
    console.log("a7aaaaaaaaaaaa:");

    if (!products || !Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Cart is empty or invalid",
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const keyMap = new Map(
      products.map(p => [
        `${p.productId}-${p.color?._id || 'noColor'}-${p.size?._id || 'noSize'}`,
        p.key
      ])
    );

    const pipeline = [
      {
        $match: {
          _id: { $in: products.map(item => new mongoose.Types.ObjectId(item.productId)) }
        }
      },
      {
        $lookup: {
          from: "variants",
          let: { productId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$productId", "$$productId"] },
                    { $in: ["$color", products.map(i => new mongoose.Types.ObjectId(i.color?._id))] },
                    { $in: ["$size", products.map(i => new mongoose.Types.ObjectId(i.size?._id))] }
                  ]
                }
              }
            },
            {
              $project: {
                price: 1,
                quantity: 1,
                color: 1,
                size: 1
              }
            }
          ],
          as: "variants"
        }
      },
      { $unwind: { path: "$variants", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          price: { $ifNull: ["$variants.price", "$price"] },
          stock: { $ifNull: ["$variants.quantity", "$stock"] },
          discount: "$discount",
          color: "$variants.color",
          size: "$variants.size"
        }
      },
      { $project: { _id: 1, price: 1, stock: 1, discount: 1, color: 1, size: 1 } }
    ];


    let productsWithVariants = await Product.aggregate(pipeline);
    console.log("productsWithVariants👌", productsWithVariants);

    productsWithVariants = productsWithVariants.map(item => {
      // هنا بنعمل combination زي اللي عملناه في keyMap
      const combination = `${item._id}-${item.color || 'noColor'}-${item.size || 'noSize'}`;
      return {
        price: item.price,
        discount: item.discount,
        stock: item.stock ?? Infinity,
        key: keyMap.get(combination) || null
      };
    });

    console.log("productsWithVariants🏷️", productsWithVariants);

    // Cache the successful response
    try {
      console.log("cacheKey", cacheKey);

      await redis.setex(cacheKey, 60, productsWithVariants);

      await redis.sadd("cache:cart:keys", cacheKey);
    } catch (error) {
      console.error("Redis cache write error:", error);
    }


    return NextResponse.json({
      success: true,
      message: "Cart checked successfully",
      data: productsWithVariants,
    });

  } catch (error) {
    console.error("Error checking cart items:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error checking cart items",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}