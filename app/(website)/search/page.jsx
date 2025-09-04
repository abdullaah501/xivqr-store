import SearchPageContent from "@/app/components/SearchPageContent";
import React, { Suspense } from "react";
import axios from "axios";

export async function generateMetadata({ searchParams }) {
  // ✅ Ensure searchParams is resolved before using
  const params = await searchParams;

  // Convert to a plain object
  const safeParams = {};
  for (const [key, value] of Object.entries(params || {})) {
    safeParams[key] = String(value);
  }

  // Ensure defaults
  if (!safeParams.page) safeParams.page = "1";
  if (!safeParams.limit) safeParams.limit = "24";
  if (!safeParams.sort) safeParams.sort = "newest";

  // Ensure filters is valid JSON
  try {
    if (safeParams.filters) {
      JSON.parse(safeParams.filters);
    } else {
      safeParams.filters = "{}";
    }
  } catch {
    safeParams.filters = "{}";
  }

  const queryString = new URLSearchParams(safeParams).toString();

  try {
    const baseUrl = process.env.NEXT_PUBLIC_URL;
    if (!baseUrl) throw new Error("NEXT_PUBLIC_URL is not defined");

    const res = await axios.get(`${baseUrl}/api/store?${queryString}`);
    const products = res.data?.data || [];
    const searchKeyword = safeParams.search || null;

    if (!products.length) {
      return {
        title: searchKeyword
          ? `لا توجد نتائج لـ "${searchKeyword}" | متجر الربيع التقني`
          : "البحث في متجر الربيع التقني",
        description: searchKeyword
          ? `لم يتم العثور على منتجات مطابقة لعبارة "${searchKeyword}" في متجر الربيع التقني.`
          : "تصفح أحدث المنتجات والعروض في متجر الربيع التقني.",
      };
    }

    const firstProduct = products[0];
    const productName = firstProduct?.title || firstProduct?.name || "";
    const imageUrl = firstProduct?.images?.[0]?.url || null;

    return {
      title: searchKeyword
        ? `نتائج ${searchKeyword} - ${products.length} منتج | متجر الربيع التقني`
        : `${products.length} منتج متاح | متجر الربيع التقني`,
      description: searchKeyword
        ? `اكتشف ${products.length} منتج مرتبط بكلمة "${searchKeyword}" مثل "${productName}" والمزيد في متجر الربيع التقني.`
        : `تصفح ${products.length} منتج متنوع مثل "${productName}" والمزيد في متجر الربيع التقني.`,
      openGraph: {
        title: searchKeyword
          ? `نتائج "${searchKeyword}" | متجر الربيع التقني`
          : `تصفح المنتجات | متجر الربيع التقني`,
        description: searchKeyword
          ? `اكتشف ${products.length} منتج مرتبط بكلمة "${searchKeyword}".`
          : `تصفح أحدث المنتجات والعروض.`,
        images: [
          {
            url: "https://www.alrabea-technology.store/logo.png",
            width: 1200,
            height: 630,
            alt: "متجر الربيع التقني - قطع الكمبيوتر والإكسسوارات",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: searchKeyword
          ? `نتائج ${searchKeyword} | متجر الربيع التقني`
          : `تصفح المنتجات | متجر الربيع التقني`,
        description: searchKeyword
          ? `اكتشف ${products.length} منتج مرتبط بكلمة "${searchKeyword}".`
          : `تصفح أحدث المنتجات والعروض.`,
        images: imageUrl ? [imageUrl] : [],
      },
    };
  } catch (error) {
    console.error("generateMetadata error:", error?.message);
    return {
      title: `متجر الربيع التقني`,
      description: `أفضل متجر لقطع الكمبيوتر والإكسسوارات الإلكترونية`,
    };
  }
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
