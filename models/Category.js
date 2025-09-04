import mongoose, { Schema } from "mongoose";

const CategorySchema = new Schema({
  name: { type: String, required: true, min: 2, max: 150, unique: true },
  slug: { type: String, unique: true },
  parent: { type: Schema.Types.ObjectId, ref: "Category", default: null }, // Main = null, Sub = has parent
  thumbnail: {
  url: { type: String },
  cloudId: { type: String },
},
}, {
  timestamps: true
});

CategorySchema.index({ name: "text", slug: "text", parent: "text" });

CategorySchema.pre("save", function (next) {
  if (!this.slug) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\u0600-\u06FF\w-]+/g, "");
  }
  next();
});


export const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
