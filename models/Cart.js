import { Schema, models, model } from "mongoose";

 const CartSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  cart: {
    type: Array,
    required: true,
    default: []
  },
}, {
  timestamps: true
});

CartSchema.index({ userId: 1, productId: 1 }, { unique: true });

export const Cart = models.Cart || model("Cart", CartSchema);
