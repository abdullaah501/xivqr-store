import connectToDatabase from "@/lib/connectToDb";
import { Size } from "@/models/Size";

export async function GET(req) {
  // Connect to the database
  await connectToDatabase();

  const sizes = await Size.find({})
    .sort({ createdAt: -1 })
    .lean();

    console.log("sizes3", sizes);
    

  if (!sizes) {
    return new Response(JSON.stringify({ message: "No sizes found" }), {
      status: 404,
    });
  }

  return new Response(
    JSON.stringify({
      success: true,
      data: sizes,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}
