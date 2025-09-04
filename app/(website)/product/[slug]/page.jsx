import { getProductsBySlug } from "@/app/actions/productsActions";
import ProductInfosShow from "@/app/components/products/ProductInfosShow";

export async function generateMetadata({ params }) {
  const { slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  try {
    const product = await getProductsBySlug(slug);

    if (!product || !product?.data?._id) {
      return {
        title: "المنتج غير موجود | متجر الربيع التقني",
        description:
          "المنتج الذي تبحث عنه غير متوفر حالياً في متجر الربيع التقني.",
      };
    }

    const title = product?.data?.title;
    const brand = product?.data?.brand?.title || "";
    const category = product?.data?.categoryId?.name || "";
    const price = product?.data?.price
      ? `${product?.data?.price} ${product?.data?.currency || "EGP"}`
      : "";

    const imageUrl = product?.data?.images?.[0]?.url || "";

    return {
      title: `${title} | ${brand ? brand + " | " : ""} متجر الربيع التقني`,
      description: `اشتري ${title} ${brand ? "من " + brand + " " : ""}${
        category ? "في فئة " + category + " " : ""
      }بأفضل سعر ${price} في متجر الربيع التقني.`,
      openGraph: {
        title: `${title} | متجر الربيع التقني`,
        description: `اكتشف ${title} ${
          brand ? "من " + brand : ""
        } في متجر الربيع التقني.`,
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
        title: `${title} | متجر الربيع التقني`,
        description: `تسوق ${title} الآن بأفضل الأسعار.`,
        images: imageUrl ? [imageUrl] : [],
      },
    };
  } catch (err) {
    console.error("Error in product metadata:", err);
    return {
      title: "متجر الربيع التقني",
      description: "أفضل متجر لقطع الكمبيوتر والإكسسوارات الإلكترونية",
    };
  }
}

export default async function Product({ params }) {
  const { slug: encodedSlug } = await params;
  const slug = decodeURIComponent(encodedSlug);
  const product = await getProductsBySlug(slug);

  console.log("productdasdas", product);

  return (
    <div className="min-h-screen">
      <ProductInfosShow
        status={product?.success}
        product={JSON.stringify(product)}
      />
    </div>
  );
}
