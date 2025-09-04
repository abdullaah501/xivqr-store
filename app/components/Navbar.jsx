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

export default function Navbar() {
  const cartCounter = useCartStore((state) => state.cartCounter);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: session } = useSession();

  const { data, isLoading } = useQuery({
    queryKey: ["fullCategories"],
    queryFn: async () => {
      const response = await api.get("/categories?dataType=full");
      return response.data.data;
    },
    refetchOnWindowFocus: false,
    onError: (err) => console.error("Query error:", err),
  });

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

    <div>
      
    </div>
  );
}
