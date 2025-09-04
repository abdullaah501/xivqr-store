import { getAllUi } from "@/app/actions/productsActions";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import BannersSection from "@/app/components/uiEditor/BannersSection";
import CarouselSection from "@/app/components/uiEditor/CarouselSection";
import CategoriesSection from "@/app/components/uiEditor/CategoriesSection";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Ui() {
  const { user } = await getServerSession(authOptions);

  if (!user) {
    return redirect("/");
  } 

  const {data: allUi = {}} = await getAllUi();
  
  return (
    <>
      <CarouselSection gallery={allUi?.carouselSection} />

      <CategoriesSection categoriesFromDb={allUi?.categoriesSection} />

      <BannersSection bannersData={allUi?.bannersSection} />
    </>
  );
}
