import { NextResponse } from "next/server";
import {
  getAllBrandsMap,
  getAllCategoriesMap,
  getAllProductsMap,
} from "../actions/productsActions";

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  let staticPages = ["", "login"];
  let brands = [];
  let categories = [];
  let products = [];

  try {
    const productsData = await getAllProductsMap();
    const brandsData = await getAllBrandsMap();
    const categoriesData = await getAllCategoriesMap();

    console.log("productsData", productsData);
    console.log("brandsData", brandsData);
    console.log("categoriesData", categoriesData);

    brands = brandsData.data || [];
    categories = categoriesData.data || [];
    products = productsData.data || [];
  } catch (error) {
    console.error("Error fetching products:", error);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    ${staticPages
      .map(
        (url) => `
      <url>
        <loc>${escapeXml(`${process.env.NEXT_PUBLIC_URL}/${url}`)}</loc>
        <lastmod>2025-08-25T00:52:45.735Z</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
      </url>`
      )
      .join("")}
    ${brands
      .map(
        (brand) => `
      <url>
        <loc>${escapeXml(
          `${process.env.NEXT_PUBLIC_URL}/brand/${brand?._id}?name=${brand?.title}`
        )}</loc>
        <lastmod>${
          brand?.createdAt
            ? new Date(brand?.createdAt).toISOString()
            : new Date().toISOString()
        }</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
      </url>`
      )
      .join("")}
    ${categories
      .map(
        (category) => `
      <url>
        <loc>${escapeXml(
          `${process.env.NEXT_PUBLIC_URL}/categories/${category?._id}?name=${
            category?.name
          }&type=${category?.parent === null ? "category" : "subCategory"}`
        )}</loc>
        <lastmod>${
          category?.updatedAt
            ? new Date(category?.updatedAt).toISOString()
            : new Date().toISOString()
        }</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
      </url>`
      )
      .join("")}
    ${products
      .map(
        (product) => `
      <url>
        <loc>${escapeXml(
          `${process.env.NEXT_PUBLIC_URL}/product/${product?.slug}`
        )}</loc>
        <lastmod>${new Date(product?.updatedAt).toISOString()}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
      </url>`
      )
      .join("")}
  </urlset>`;

  return new NextResponse(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
