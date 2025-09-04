// app/api/cart/check/route.js
import { NextResponse } from 'next/server';
import mongoose, { Types } from 'mongoose';
const { ObjectId } = Types;

import connectToDatabase from '@/lib/connectToDb';
import { Product } from '@/models/Product';
import { Cart } from '@/models/Cart';
import { Variant } from '@/models/Variant'; // تأكد من import الـ Variant model
import { Brand } from '@/models/Brand';
import { Color } from '@/models/Color';
import { Size } from '@/models/Size';

export async function GET(request) {
  const url = new URL(request.url);
  let userId = url.searchParams.get('userId');

  
  try {
    // التحقق من وجود userId
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID is required.",
        },
        { status: 401 }
      );
    }
    
    if (userId.startsWith('"') && userId.endsWith('"')) {
      userId = userId.slice(1, -1);
    }
    console.log("user🖼️🖼️🖼️", new ObjectId(userId));
    await connectToDatabase();

    // جلب بيانات العربة
    const cartData = await Cart.findOne({ userId: new ObjectId(userId) }).lean();
  console.log("cart🖼️🖼️🖼️", cartData);

    // التحقق من وجود العربة ووجود منتجات بداخلها
    if (!cartData?._id) {
      return NextResponse.json(
        {
          success: false,
          message: "Cart is empty or invalid",
        },
        { status: 400 }
      );
    }

    // التحقق من وجود منتجات في العربة
    if (!Array.isArray(cartData.cart) || cartData.cart.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Cart is empty or invalid",
        },
        { status: 400 }
      );
    }

    // معالجة كل عنصر في الـ cart بشكل منفصل ودقيق
    const result = [];

    for (const cartItem of cartData.cart) {
      // التحقق من صحة productId
      if (!mongoose.Types.ObjectId.isValid(cartItem.productId)) {
        continue;
      }

      // جلب بيانات المنتج
      const product = await Product.findOne({
        _id: cartItem.productId,
        approved: true,
        status: { $ne: 'deleted' },
        deletedAt: { $exists: false }
      }).populate('brand', 'title').lean();

      if (!product) {
        continue;
      }

      let variant = null;
      let color = null;
      let size = null;

      // البحث عن الـ variant المطابق تماماً
      if (cartItem.color?._id && cartItem.size?._id) {
        variant = await Variant.findOne({
          productId: cartItem.productId,
          color: cartItem.color._id,
          size: cartItem.size._id,
          status: { $ne: 'deleted' }
        }).populate([
          { path: 'color', 'select': 'title hex' },
          { path: 'size' , 'select': 'title ' }
        ]).lean();

        if (variant) {
          color = variant.color;
          size = variant.size;
        }
      }

      // تحديد البيانات الأساسية
      const basePrice = variant ? variant.price : product.price;
      const stock = variant ? variant.quantity : 0;
      const requestedQty = cartItem.quantity || 1;
      const isAvailable = stock >= requestedQty;

      // تحديد الحالة
      let status = 'available';
      if (!variant && (cartItem.color?._id || cartItem.size?._id)) {
        status = 'variant_not_found';
      } else if (stock === 0) {
        status = 'out_of_stock';
      } else if (!isAvailable) {
        status = 'insufficient_stock';
      }

      result.push({
        productId: product._id,
        code: product.code,
        title: product.title,
        basePrice: product.price,
        discount: product.discount || 0,
        image: product.images && product.images.length > 0 ? product.images[0] : null,
        color: color, // الـ object كامل
        size: size,   // الـ object كامل
        price: basePrice,
        stock: stock,
        brand: product.brand?.name || null,
        key: cartItem.key || Math.random().toString(36).substr(2, 9),
        quantity: requestedQty,
        available: isAvailable,
        status: status
      });
    }

    console.log("productsWithVariants🤑", result)

    return NextResponse.json({
      success: true,
      message: "Cart items checked successfully",
      data: result,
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