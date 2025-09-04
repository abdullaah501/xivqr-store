import Carousel from "../components/Carousel";
import CategoriesSlider from "../components/CategoriesSlider";
import Banner from "../components/Banner";
import ProductsSections from "../components/ProductsSections";
import ThreeColsBanner from "../components/ThreeColsBanner";
import GridBanner from "../components/GridBanner";
import BrandsSection from "../components/BrandsSection";
import { getAllUi } from "../actions/productsActions";

export const metadata = {
  title: "متجر الربيع التقني | متجر قطع كمبيوتر وإكسسوارات إلكترونية",
  description:
    "متجر الربيع التقني يقدم أحدث قطع الكمبيوتر والإكسسوارات الإلكترونية بأفضل الأسعار. شاشات، كيبوردات، ماوسات، سماعات وأكثر.",
  keywords: [
    "متجر الربيع التقني",
    "متجر كمبيوتر",
    "قطع كمبيوتر",
    "إكسسوارات كمبيوتر",
    "سماعات",
    "ماوس",
    "كيبورد",
    "شاشات",
    "هارد ديسك",
  ],
  openGraph: {
    title: "متجر الربيع التقني | متجر قطع كمبيوتر وإكسسوارات إلكترونية",
    description:
      "تسوق أحدث قطع الكمبيوتر والإكسسوارات الإلكترونية بأفضل الأسعار من متجر الربيع التقني.",
    url: "https://www.alrabea-technology.store",
    siteName: "متجر الربيع التقني",
    images: [
      {
        url: "https://www.alrabea-technology.store/logo.png",
        width: 1200,
        height: 630,
        alt: "متجر الربيع التقني - قطع الكمبيوتر والإكسسوارات",
      },
    ],
    locale: "ar_EG",
    type: "website",
  },
  alternates: {
    canonical: "https://www.alrabea-technology.store",
  },
};

export default async function Home() {
  const { data: allUi = {} } = await getAllUi();

  return (
    <div className="px-2">
      <Carousel pics={allUi?.carouselSection} />
      <CategoriesSlider />
      {allUi?.bannersSection?.full && (
        <Banner banner={allUi?.bannersSection?.full} />
      )}
      {allUi?.categoriesSection?.cat1 && (
        <ProductsSections categories={allUi?.categoriesSection?.cat1} />
      )}
      <ThreeColsBanner pics={allUi?.bannersSection?.block} />
      {allUi?.categoriesSection?.cat2 && (
        <ProductsSections categories={allUi?.categoriesSection?.cat2} />
      )}
      <p className="font-beatrice text-2xl">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Exercitationem
        expedita veritatis quia voluptates nulla rerum ipsa, similique odit
        facilis repudiandae delectus unde, labore quidem, dolores ad distinctio
        quaerat fugit dignissimos!
      </p>
      {/* <ThreeColsBanner /> */}
      {allUi?.bannersSection?.grid && (
        <GridBanner pics={allUi?.bannersSection?.grid} />
      )}
      {allUi?.categoriesSection?.cat3 && (
        <ProductsSections categories={allUi?.categoriesSection?.cat3} />
      )}
      {/* <GridBanner /> */}
      {/* <ThreeColsBanner /> */}
      {allUi?.categoriesSection?.cat4 && (
        <ProductsSections categories={allUi?.categoriesSection?.cat4} />
      )}
      <BrandsSection />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Store",
            name: "متجر الربيع التقني",
            image: "https://www.alrabea-technology.store/logo.png",
            "@id": "https://www.alrabea-technology.store",
            url: "https://www.alrabea-technology.store",
            telephone: "+20123456789",
            address: {
              "@type": "PostalAddress",
              streetAddress: "شارع مثال، القاهرة",
              addressLocality: "القاهرة",
              addressCountry: "EG",
            },
          }),
        }}
      />
    </div>
  );
}
