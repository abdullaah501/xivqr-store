"use client";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa6";
import Image from "next/image";
import SideNavLink from "./SideNavLink";

export default function Sidenav() {
  const adminLinks = [
    { id: 1, title: "المنتجات", href: "/dashboard/products" },
    { id: 2, title: "الفئات", href: "/dashboard/categories" },
    { id: 3, title: "الواجهات", href: "/dashboard/ui" },
  ];

  return (
    <aside className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 fixed w-1/5 h-screen text-white flex flex-col items-center justify-between pb-6 shadow-2xl border-r border-slate-700/50">
      {/* Header Section */}
      <div className="flex flex-col items-center w-full">
        {/* Back Button */}
        <div className="w-full flex items-center px-4 py-3">
          <Link
            href="/"
            className="group w-fit p-3 rounded-xl hover:bg-slate-700/50 transition-all duration-300 backdrop-blur-sm"
          >
            <FaArrowLeft
              size={20}
              className="cursor-pointer text-slate-300 group-hover:text-white group-hover:translate-x-1 transition-all duration-300"
            />
          </Link>
        </div>

        {/* Logo Section */}
        <div className="relative mt-2 mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full blur-xl"></div>
          <Link
            href="/"
            className="relative block p-4 rounded-2xl hover:bg-slate-700/30 transition-all duration-500 hover:scale-105 backdrop-blur-sm"
          >
            <Image
              src="/logo.png"
              alt="logo"
              width={160}
              height={160}
              className="cursor-pointer drop-shadow-2xl"
            />
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="w-full px-4">
          <nav className="flex flex-col gap-2">
            {adminLinks.map((link, index) => (
              <div
                key={link.id}
                className="relative"
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                <SideNavLink link={link} />
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer Section */}
      <div className="w-full px-4">
        <div className="h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent mb-4"></div>
        <div className="text-center">
          <p className="text-xs text-slate-400 font-medium">لوحة التحكم</p>
        </div>
      </div>
    </aside>
  );
}
