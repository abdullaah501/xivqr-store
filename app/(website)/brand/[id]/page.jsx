import BrandProducts from "@/app/components/BrandProducts";
import api from "@/lib/axios";
import axios from "axios";

export async function generateMetadata({
  params,
  searchParams: paramsInSearch,
}) {
  const { id } = await params; // no need for await here

  let searchParams = await paramsInSearch;

  let brandName = searchParams?.name ? String(searchParams.name) : "";

  try {
    // Make sure brandId is in filters
    const filters = { brandId: id };
    const queryString = new URLSearchParams({
      filters: JSON.stringify(filters),
      page: "1",
      limit: "1", // just fetch 1 product for metadata
    }).toString();

    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_URL}/api/store?${queryString}`
    );
    const products = res.data?.data || [];

    if (!brandName && products[0]?.brand?.name) {
      brandName = products[0].brand.name;
    }

    const productExample = products[0]?.name || "";

    return {
      title: brandName
        ? `${brandName} - منتجات وعروض | متجر الربيع التقني`
        : "منتجات العلامة التجارية | متجر الربيع التقني",
      description: brandName
        ? `اكتشف منتجات ${brandName} مثل "${productExample}" والمزيد في متجر الربيع التقني.`
        : `تصفح منتجات العلامات التجارية المميزة في متجر الربيع التقني.`,
      openGraph: {
        title: brandName
          ? `${brandName} | متجر الربيع التقني`
          : "منتجات العلامة التجارية | متجر الربيع التقني",
        description: brandName
          ? `اكتشف أحدث منتجات ${brandName} في متجر الربيع التقني.`
          : `تصفح منتجاتنا المميزة.`,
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
        title: brandName
          ? `${brandName} | متجر الربيع التقني`
          : "منتجات العلامة التجارية | متجر الربيع التقني",
        description: brandName
          ? `تصفح أحدث منتجات ${brandName} في متجر الربيع التقني.`
          : `اكتشف عروضنا المميزة.`,
        images: products[0]?.images?.length ? [products[0].images[0].url] : [],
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

export default async function BrandPage({ params }) {
  const { id } = await params; // no need for await here

  return (
    <div>
      <BrandProducts brandId={id} />
    </div>
  );
}
