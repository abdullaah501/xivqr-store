import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Cart from "@/app/components/cart/Cart";
import RecentlyViewedProductsSection from "@/app/components/RecentlyViewedProductsSection";
import { getServerSession } from "next-auth";

export const metadata = {
  title: "سلة التسوق | متجر الربيع التقني",
  description:
    "سجّل دخولك إلى متجر الربيع التقني للوصول إلى حسابك، متابعة طلباتك، واستكشاف أحدث العروض والمنتجات المميزة.",
  keywords: [
    "سلة التسوق",
    "متجر الربيع التقني",
    "سلة التسوق",
    "تسوق أونلاين",
    "متجر إلكتروني",
    "عروض",
    "منتجات",
    "تسوق",
  ],
  openGraph: {
    title: "سلة التسوق | متجر الربيع التقني",
    description:
      "عرض سلة التسوق في متجر الربيع التقني. اضف منتجاتك إلى سلة التسوق واتبع التقدم في عملية الشراء.",
    url: "https://www.alrabea-technology.store/cart",
    siteName: "متجر الربيع التقني",
    locale: "ar_EG",
    type: "website",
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
    title: "سلة التسوق | متجر الربيع التقني",
    description:
      "عرض سلة التسوق في متجر الربيع التقني. اضف منتجاتك إلى سلة التسوق واتبع التقدم في عملية الشراء.",
    images: ["https://www.alrabea-technology.store/logo.png"],
  },
};

export default async function CartPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen text-primary-gray">
      <Cart userId={JSON.stringify(session?.user?.id)} />

      <RecentlyViewedProductsSection />
    </div>
  );
}
