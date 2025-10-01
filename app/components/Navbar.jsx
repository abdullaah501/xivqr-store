"use client";

import Image from "next/image";
import Link from "next/link";
import { IoCartOutline } from "react-icons/io5";
import { CiSearch } from "react-icons/ci";
import { RxHamburgerMenu } from "react-icons/rx";
import { useState } from "react";
import MobileSidebar from "./MobileSidebar";
import DesktopCategoryMenu from "./DesktopCategoryMenu";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import SearchBar from "./products/SearchBar";
import { useRouter } from "next/navigation";
import { useCartStore } from "../store/productStore";
import { useSession } from "next-auth/react";
import SignOutBtn from "./ui/SignoutBtn";
import { CiHeart } from "react-icons/ci";
import { LuShoppingBag } from "react-icons/lu";
import { LuUserRound } from "react-icons/lu";
import { TbMenuDeep } from "react-icons/tb";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  // const cartCounter = useCartStore((state) => state.cartCounter);

  // const [sidebarOpen, setSidebarOpen] = useState(false);

  // const { data: session } = useSession();

  // const { data, isLoading } = useQuery({
  //   queryKey: ["fullCategories"],
  //   queryFn: async () => {
  //     const response = await api.get("/categories?dataType=full");
  //     return response.data.data;
  //   },
  //   refetchOnWindowFocus: false,
  //   onError: (err) => console.error("Query error:", err),
  // });

  return (
    // <div className="bg-primary-blue w-full relative z-50">
    //   <nav className="p-4 flex md:justify-between items-center max-w-[1440px] mx-auto">
    //     <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
    //       <button
    //         type="button"
    //         onClick={() => setSidebarOpen(true)}
    //         title="Open sidebar"
    //         className="md:hidden text-white"
    //       >
    //         <RxHamburgerMenu size={26} />
    //       </button>

    //       <SearchBar className={"md:hidden"} />

    //       <Link href="/" className="flex items-center">
    //         <Image
    //           src="/logo.png"
    //           alt="logo"
    //           width={80}
    //           height={80}
    //           className="w-auto h-12 sm:h-16"
    //         />
    //       </Link>
    //     </div>

    //     <div className="flex-1 hidden md:block mx-4 rounded-lg overflow-hidden">
    //       <SearchBar className={"hidden md:block"} />
    //     </div>

    //     <div className="hidden md:flex items-center gap-6">
    //       {!session ? (
    //         <div className="text-end">
    //           <p className="text-sm text-light-blue whitespace-nowrap">
    //             تسجيل الدخول / حساب جديد
    //           </p>
    //           <Link href="/login" className="text-white text-sm">
    //             حسابي
    //           </Link>
    //         </div>
    //       ) : session?.user?.role === "admin" ? (
    //         <Link href="/dashboard/products" className="text-white text-sm">
    //           لوحة التحكم
    //         </Link>
    //       ) : (
    //         <div className="text-end flex items-center flex-col gap-1">
    //           <p className="text-sm text-light-blue whitespace-nowrap">
    //             مرحبا {session?.user?.name}
    //           </p>
    //           <SignOutBtn />
    //         </div>
    //       )}
    //       <Link
    //         href="/cart"
    //         className="flex items-center gap-2 text-white relative text-sm"
    //       >
    //         <span className="absolute text-black -top-2 -right-2 text-[10px] sm:text-xs h-5 w-5 bg-primary-yellow rounded-full flex justify-center items-center font-bold">
    //           {cartCounter}
    //         </span>
    //         <IoCartOutline size={24} />
    //         <span className="hidden sm:inline">عربة التسوق</span>
    //       </Link>
    //     </div>
    //   </nav>

    //   <DesktopCategoryMenu isLoading={isLoading} sectionsLinks={data} />

    //   <MobileSidebar
    //     cartCounter={cartCounter}
    //     session={session}
    //     links={data}
    //     isLoading={isLoading}
    //     isOpen={sidebarOpen}
    //     onClose={() => setSidebarOpen(false)}
    //   />
    // </div>

    <>
      {/* Navbar */}
      <div className="text-black flex justify-between items-center max-w-[1500px] mx-auto py-3 px-4 sm:px-6 lg:px-8">
        {/* Left section */}
        <div className="flex-1 flex items-center gap-5">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="sm:hidden"
          >
            <TbMenuDeep className="rotate-y-180" size={28} />
          </button>

          {/* Desktop Links */}
          <div className="hidden sm:flex items-center gap-5">
            <Link href="/">Home</Link>
            <Link href="/collections">Collections</Link>
            <Link href="/new">New</Link>
          </div>
        </div>

        {/* Center Logo */}
        <div className="flex-1">
          <Image
            src="/logo.svg"
            className="mx-auto"
            alt="Logo"
            width={40}
            height={40}
          />
        </div>

        {/* Right Section (Desktop only) */}
        <div className="flex items-center justify-end flex-1 gap-6 sm:gap-10">
          <button
            className="hidden sm:block bg-[#282828] text-white p-2 rounded-full"
            type="button"
          >
            <CiHeart size={25} className="rotate-[-30deg]" />
          </button>
          <Link href="/cart" className="hidden sm:flex items-center">
            <div className="bg-[#282828] text-white rounded-xl text-sm py-2.5 px-3">
              Cart
            </div>
            <div className="bg-[#282828] text-white p-1 rounded-full -ml-1">
              <div className="bg-white rounded-full p-1">
                <LuShoppingBag className="text-black" size={25} />
              </div>
            </div>
          </Link>
          <button
            className="bg-[#282828] text-white p-2 rounded-full"
            type="button"
          >
            <LuUserRound size={25} />
          </button>
        </div>
      </div>

      {/* Sidebar (Mobile Only) */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setIsOpen(false)}
      >
        <div
          className={`absolute top-0 left-0 h-full w-72 bg-white shadow-lg p-6 transition-all duration-300 ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            className="mb-6 text-gray-600 hover:text-black"
            onClick={() => setIsOpen(false)}
          >
            ✕
          </button>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-6 text-lg mb-10">
            <Link href="/" onClick={() => setIsOpen(false)}>
              Home
            </Link>
            <Link href="/collections" onClick={() => setIsOpen(false)}>
              Collections
            </Link>
            <Link href="/new" onClick={() => setIsOpen(false)}>
              New
            </Link>
          </nav>

          {/* Icons (Mobile only) */}
          <div className="flex flex-col gap-4">
            <Link
              href="/wishlist"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 bg-[#282828] text-white p-3 rounded-lg"
            >
              <CiHeart size={22} className="rotate-[-30deg]" />
              Wishlist
            </Link>

            <Link
              href="/cart"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 bg-[#282828] text-white p-3 rounded-lg"
            >
              <LuShoppingBag size={22} />
              Cart
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
