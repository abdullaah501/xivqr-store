import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import BrandsForm from './../../../components/forms/BrandsForm';

export default async function Brands() {
  const { user } = await getServerSession(authOptions);

  if (!user) {
    return redirect("/");
  } 

  return (
    <>
      <BrandsForm />
    </>
  );
}
