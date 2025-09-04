import connectToDatabase from "@/lib/connectToDb";
import { Tag } from "@/models/Tags";

export async function GET(req) {
  try {
    await connectToDatabase();

    const tags = await Tag.find({}).sort({ createdAt: -1 });

    if (!tags || tags.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No tags found",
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
        message: "Tags found",
        data: tags,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in GET /api/tags:", error);

    return new Response(
      JSON.stringify({
        success: false,
        message: error?.message || "Server error fetching tags",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
