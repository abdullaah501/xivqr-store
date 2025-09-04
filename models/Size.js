import { model, models, Schema } from "mongoose";

const SizesSchema = new Schema({
  title: { type: String, required: true },
  desc: { type: String },
  unit: {
    type: String,
    enum: ["cm", "inches", "feet", "yards", "meters", "kg", "g", "l", "pieces"],
    default: "cm",
  },
  dimensions: {
    chest: Number,
    waist: Number,
    height: Number,
    length: Number,
    weight: Number,
    volume: Number,
  },
  type: {
    type: String,
    enum: ["clothing", "electronics", "food", "general"],
    default: "general",
  },
});

SizesSchema.index({ title: "text", desc: "text" });

export const Size = models?.Size || model("Size", SizesSchema);