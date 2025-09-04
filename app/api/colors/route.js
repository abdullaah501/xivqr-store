import connectToDatabase from "@/lib/connectToDb";
import { Color } from "@/models/Color";

export async function GET(req) {
  try {
    await connectToDatabase();

    const colors = await Color.find({}).sort({ createdAt: -1 });

    if (!colors || colors.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No colors found",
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
        message: "Colors found",
        data: colors,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in GET /api/colors:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: error?.message || "Server error fetching colors",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
