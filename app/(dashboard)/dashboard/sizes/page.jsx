import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SizesForm from "@/app/components/forms/SizesForm";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Size() {
  const { user } = await getServerSession(authOptions);

  if (!user) {
    return redirect("/");
  } 

  return (
    <>
      <SizesForm />
    </>
  );
}
