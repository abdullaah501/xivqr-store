// app/api/cart/check/route.js
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/connectToDb';
import { Cart } from '@/models/Cart';

export async function POST(request) {
  
  try {
    const {userId, cart} = await request.json();
    console.log("id👌", userId, cart);

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID is required.",
        },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const res = await Cart.updateOne(
      { userId },
      { $set: { cart: cart.length > 0 ? cart : []  } },
      { upsert: true }
    );

    if (res.modifiedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Cart not updated",
        },
        { status: 400 }
      );
    }
    
    console.log("raes", res);

    return NextResponse.json({
      success: true,
      message: "Cart updated successfully",
    });

  } catch (error) {
    console.error("Error updating cart items:", error);
    
    return NextResponse.json(
      {
        success: false,
        message: "Error updating cart items",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}