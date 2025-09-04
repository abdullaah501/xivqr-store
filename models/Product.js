import { model, models, Schema } from "mongoose";
import uniqid from "uniqid";

const ProductSchema = new Schema(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    subCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    title: { type: String, required: true, min: 2, max: 150 },
    desc: { type: String, min: 2, max: 15000 },
    slug: { type: String, unique: true },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    images: [
      {
        url: String,
        cloudId: String,
        alt: String,
      }
    ],
    features: [
      {
        key: { type: String },
        value: { type: String },
      }
    ],
    brand: { type: Schema.Types.ObjectId, ref: "Brand", default: null },
    ratings: [
      {
        fingerprint: { type: String, required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
      },
    ],
    price: { type: Number, required: true, min: 0 },
    // quantity: { type: Number, min: 0, default: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    averageRating: { type: Number, default: 0 }, // For caching the average rating
    code: { type: String, unique: true }, // Unique product code
    createdAt: { type: Date, default: Date.now }, // Timestamp
    approved: { type: Boolean, default: true }, // Moderation flag
    hot: { type: Boolean, default: false },
    embed: { type: Boolean, default: false },
    url: { type: String, default: "" },
    source: { type: String, default: "" },
    currency: { type: String, default: "EGP", enum: ["EGP", "USD", "SAR", "EUR"] },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// virtual populate
ProductSchema.virtual("variants", {
  ref: "Variant",
  localField: "_id",
  foreignField: "productId",
});

ProductSchema.set("toObject", { virtuals: true });
ProductSchema.set("toJSON", { virtuals: true });

// Generate a unique code before saving the document
ProductSchema.pre("save", function (next) {
  const uniq = uniqid().slice(-6); // 6 حروف أكثر أمانًا

  if (!this.code) {
    this.code = `PRD-${uniq.toUpperCase()}` // Generate a new unique code
  }
    if (!this.slug) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\u0600-\u06FF\w-]+/g, "");
  }
  next();
});

ProductSchema.methods.calculateAverageRating = function () {
  if (this.ratings.length === 0) return 0;

  const sum = this.ratings.reduce((total, r) => total + r.rating, 0);
  const avg = sum / this.ratings.length;
  return avg.toFixed(2);
};

ProductSchema.index({ title: "text", desc: "text", code: "text", slug: "text" }); // Text index for search optimization

ProductSchema.index({ approved: 1, brand: 1, tags: 1, price: 1 }); 
ProductSchema.index({ approved: 1, categoryId: 1, subCategoryId: 1, price: -1 }); 
ProductSchema.index({ approved: 1, createdAt: -1 }); 
ProductSchema.index({ approved: 1, views: -1 });
ProductSchema.index({ "ratings.userId": 1, "ratings.rating": 1 }); // Optimized rating lookup

export const Product = models?.Product || model("Product", ProductSchema);