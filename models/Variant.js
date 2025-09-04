import { Schema, model, models } from "mongoose";
// import uniqid from "uniqid";

const VariantSchema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
   color: { type: Schema.Types.ObjectId, ref: "Color", default: null },
   name: { type: String, required: true },
   
  // images: {
  //   type: [String],
  //   default: [],
  // },
  size: { type: Schema.Types.ObjectId, ref: "Size", default: null },
  model: { type: String },
  price: { type: Number },
  quantity: { type: Number },
//   SKU: {
//     type: String,
//     unique: true,
//     required: true,
//   },
//   barcode: {
//     type: String,
//     unique: true,
//     required: false,
//   },
}, { timestamps: true });

// VariantSchema.index({ SKU: "text", barcode: "text" });

VariantSchema.index({ productId: "text", color: "text" });

VariantSchema.index({ productId: 1, color: 1, size: 1 });

// VariantSchema.pre("save", function (next) {
//   if (!this.SKU) {
//     this.SKU = `VAR-${uniqid().slice(-6).toUpperCase()}`;
//   }
//   next();
// });

export const Variant = models.Variant || model("Variant", VariantSchema);
