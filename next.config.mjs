/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["o5n7.fra.idrivee2-41.com"],
  },
  async rewrites() {
    return [
      {
        source: "/sitemap.xml",
        destination: "/sitemap", // Points /sitemap.xml to your app/sitemap route
      },
    ];
  },
};

export default nextConfig;
