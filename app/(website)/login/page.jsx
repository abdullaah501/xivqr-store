import SignInBtn from "@/app/components/ui/SignInBtn";
import { FaGoogle } from "react-icons/fa6";

export const metadata = {
  title: "تسجيل الدخول | متجر الربيع التقني",
  description:
    "سجّل دخولك إلى متجر الربيع التقني للوصول إلى حسابك، متابعة طلباتك، واستكشاف أحدث العروض والمنتجات المميزة.",
  keywords: [
    "تسجيل الدخول",
    "متجر الربيع التقني",
    "تسجيل دخول العملاء",
    "تسوق أونلاين",
    "متجر إلكتروني",
    "عروض",
    "منتجات",
    "تسوق",
  ],
  openGraph: {
    title: "تسجيل الدخول | متجر الربيع التقني",
    description:
      "ادخل إلى حسابك في متجر الربيع التقني واستمتع بتجربة تسوق سهلة وسريعة مع أفضل العروض.",
    url: "https://www.alrabea-technology.store/login",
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
    title: "تسجيل الدخول | متجر الربيع التقني",
    description:
      "سجّل دخولك الآن في متجر الربيع التقني للحصول على تجربة تسوق استثنائية.",
    images: ["https://www.alrabea-technology.store/logo.png"],
  },
};

export default function Login() {
  return (
    <div className="min-h-[80vh] flex items-center">
      <div className="max-w-96 mx-auto py-4">
        <h2 className="text-2xl font-bold text-center mb-4">
          تسجيل الدخول لحسابي او إنشاء حساب جديد
        </h2>
        <div className="flex flex-col gap-2 w-full">
          <SignInBtn
            title={
              <span className="flex items-center justify-center gap-2 text-center">
                <FaGoogle size={22} /> تسجيل الدخول باستخدام Google
              </span>
            }
          />
        </div>
      </div>
    </div>
  );
}
