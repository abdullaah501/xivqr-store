import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Toaster } from "react-hot-toast";
import Head from "next/head";
// import QueryProvider from "@/lib/QueryProvider";
// import Sidenav from "@/components/ui/Sidenav";
import { authOptions } from "../api/auth/[...nextauth]/route";
import QueryProvider from "@/lib/QueryProvider";
import Sidenav from "../components/ui/Sidenav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// SEO Metadata
export const metadata = {
  title: "متجر الربيع التقني | متجر قطع كمبيوتر وإكسسوارات إلكترونية",
  description: "متجر الربيع التقني | متجر قطع كمبيوتر وإكسسوارات إلكترونية",
  keywords:
    "anesthesia training, anesthesiology courses, pain management, anesthesia techniques, medical education",
  author: "متجر الربيع التقني",
  siteUrl: "https://eilajshamil.com",
  image: "https://eilajshamil.com/logo.png",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);

  if (!session || session?.user?.role !== "admin") {
    redirect("/");
  }

  return (
    <html lang="en">
      <Head>
        {/* Primary Meta Tags */}
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
        <meta name="keywords" content={metadata.keywords} />
        <meta name="author" content={metadata.author} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* Open Graph (Facebook & LinkedIn) */}
        <meta property="og:title" content={metadata.title} />
        <meta property="og:description" content={metadata.description} />
        <meta property="og:image" content={metadata.image} />
        <meta property="og:url" content={metadata.siteUrl} />
        <meta property="og:type" content="website" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metadata.title} />
        <meta name="twitter:description" content={metadata.description} />
        <meta name="twitter:image" content={metadata.image} />

        {/* Canonical URL */}
        <link rel="canonical" href={metadata.siteUrl} />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </Head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <main className="flex">
          <Toaster />
          <Sidenav />
          <div className="bg-[#f5f5f5] text-black w-4/5 min-h-screen ml-auto">
            <QueryProvider>{children}</QueryProvider>
          </div>
        </main>
      </body>
    </html>
  );
}
