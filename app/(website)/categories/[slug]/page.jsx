import SlugPageContent from "@/app/components/SlugPageContent";
import axios from "axios";

export async function generateMetadata({
  params,
  searchParams: paramsInSearch,
}) {
  const { slug } = await params;

  let searchParams = await paramsInSearch;

  // نحول searchParams لكائن آمن
  const safeParams = {};
  for (const [key, value] of Object.entries(searchParams)) {
    safeParams[key] = String(value);
  }

  const queryString = new URLSearchParams({
    filters: JSON.stringify({ category: slug }),
    ...safeParams,
  }).toString();

  try {
    const baseUrl = process.env.NEXT_PUBLIC_URL;
    if (!baseUrl) {
      throw new Error("NEXT_PUBLIC_URL is not defined");
    }

    const res = await axios.get(`${baseUrl}/api/store?${queryString}`);
    const firstCategory = res.data?.data?.[0];

    if (!firstCategory) {
      return {
        title: `منتجات ${slug} | متجر الربيع التقني`,
        description: `تصفح منتجات ${slug} من متجر الربيع التقني.`,
      };
    }

    // إعداد الميتاداتا باستخدام البيانات
    const categoryName = firstCategory.categoryId?.name || slug;
    const productTitle = firstCategory.title;
    const imageUrl = firstCategory.images?.[0]?.url || null;

    return {
      title: `${
        safeParams?.type === "subCategory"
          ? firstCategory?.subCategoryId?.name
          : firstCategory?.categoryId?.name
      } | متجر الربيع التقني`,
      description: `تسوق "${productTitle}" من قسم ${categoryName} في متجر الربيع التقني بأفضل الأسعار وخدمة التوصيل السريع.`,
      openGraph: {
        title: `${categoryName} - ${productTitle} | متجر الربيع التقني`,
        description: `تسوق "${productTitle}" من قسم ${categoryName} في متجر الربيع التقني بأفضل الأسعار وخدمة التوصيل السريع.`,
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
        title: `${categoryName} - ${productTitle} | متجر الربيع التقني`,
        description: `تسوق "${productTitle}" من قسم ${categoryName} في متجر الربيع التقني.`,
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

export default function Page() {
  return <SlugPageContent />;
}
