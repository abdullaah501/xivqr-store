import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import ColorsForm from './../../../components/forms/ColorsForm';

export default async function Colors() {
  const { user } = await getServerSession(authOptions);

  if (!user) {
    return redirect("/");
  } 

  return (
    <>
      <ColorsForm />
    </>
  );
}
