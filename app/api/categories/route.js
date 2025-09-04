import connectToDatabase from "@/lib/connectToDb";
import { Category } from "@/models/Category";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const search = searchParams.get("search") || "";
    const parent = searchParams.get("parent") || null;
    const dataType = searchParams.get("dataType") || "";

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
      ];
    }

    if (parent) {
      query.parent = parent;
    }

    const total = await Category.countDocuments(query);

    const categories = await Category.find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .lean();

    const categoryMap = new Map();
    let data = [];

    if (dataType === "full") {
      for (const cat of categories) {
        if (cat.parent) {
          const key = cat.parent.toString();
          if (!categoryMap.has(key)) categoryMap.set(key, []);
          categoryMap.get(key).push(cat);
        }
      }

      data = categories
        .filter((cat) => !cat.parent)
        .map((cat) => ({
          ...cat,
          subCategories: categoryMap.get(cat._id.toString()) || [],
        }));
    } else if (dataType === "split") {
      for (const cat of categories) {
        const key = !cat.parent ? "main" : "sub";
        categoryMap.set(key, [...(categoryMap.get(key) || []), cat]);
      }

      data = {
        mainCategories: categoryMap.get("main") || [],
        subCategories: categoryMap.get("sub") || [],
      };
    } else {
      data = categories;
    }

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("GET /api/categories Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch categories." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectToDatabase();

    const body = await req.json();

    const { name, parent, thumbnail } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Name are required." },
        { status: 400 }
      );
    }

    const existing = await Category.findOne({ name });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Name already exists." },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name,
      parent: parent || null,
      thumbnail,
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "Failed to create category." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/categories Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create category." },
      { status: 500 }
    );
  }
}
