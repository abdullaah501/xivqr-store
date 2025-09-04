import connectToDatabase from "@/lib/connectToDb";
import { Brand } from "@/models/Brand";

export async function GET(req) {
  // Connect to the database
  await connectToDatabase();

  const brands = await Brand.find({}).sort({ createdAt: -1 });

  if (!brands || brands.length === 0) {
    return new Response(
      JSON.stringify({
        success: true,
        message: "No brands found",
        data: [],
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({
      success: true,
      data: brands,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}
