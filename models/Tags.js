// models/Tag.ts
import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    desc: { type: String },
    slug: { type: String, unique: true }, // useful for URLs or filters
  },
  { timestamps: true }
);

tagSchema.index({ title: "text", slug: "text" });

tagSchema.pre("save", function (next) {
  if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\u0600-\u06FF\w-]+/g, "");
  }
  next();
});

export const Tag = mongoose.models.Tag || mongoose.model("Tag", tagSchema);
