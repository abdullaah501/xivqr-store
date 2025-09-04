import { model, models, Schema } from "mongoose";

const BrandSchema = new Schema(
  {
    title: { type: String, required: true },
    desc: { type: String },
    thumbnail: {
      url: { type: String },
      cloudId: { type: String },
    },
  }, {
    timestamps: true
  });

export const Brand = models?.Brand || model("Brand", BrandSchema);
