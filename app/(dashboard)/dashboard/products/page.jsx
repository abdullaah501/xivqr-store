import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import ProductsWrapper from "@/app/components/products/ProductsWrapper";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Products() {
  const { user } = await getServerSession(authOptions);

  if (!user || user?.role !== "admin") {
    return redirect("/");
  }

  return (
    <>
      <ProductsWrapper />
    </>
  );
}
