export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_URL || "https://your-domain.com";

  const disallow = [
    "/dashboard/brands",
    "/dashboard/products",
    "/dashboard/categories",
    "/dashboard/sizes",
    "/dashboard/colors",
    "/dashboard/ui",
  ];

  const content = `
User-agent: *
Allow: /

${disallow.map((path) => `Disallow: ${path}`).join("\n")}

Sitemap: ${baseUrl}/sitemap.xml
  `.trim();

  return new Response(content, {
    headers: { "Content-Type": "text/plain" },
  });
}
