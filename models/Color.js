import { model, models, Schema } from "mongoose";

const ColorSchema = new Schema({
  title: { type: String, required: true },
  hex: { type: String, required: true },
});

ColorSchema.index({ title: "text", hex: "text" });

export const Color = models?.Color || model("Color", ColorSchema);
