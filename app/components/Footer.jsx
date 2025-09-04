"use client";

import Link from "next/link";
import React, { useState } from "react";
import { IoLocationOutline } from "react-icons/io5";
import { LiaPhoneVolumeSolid } from "react-icons/lia";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

export default function Footer() {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  const { data, isLoading } = useQuery({
    queryKey: ["splittedCategories"],
    queryFn: async () => {
      const response = await api.get("/categories?dataType=split");
      return response.data.data;
    },
    refetchOnWindowFocus: false,
    onError: (err) => console.error("Query error:", err),
  });

  return (
    <footer className="bg-primary-blue text-white px-2.5">
      {/* Newsletter */}
      <div className="max-w-7xl mx-auto border-b pt-20 pb-10 border-border-gray flex flex-col md:flex-row justify-between gap-8">
        <div className="flex-1">
          <p className="text-xl font-bold mb-4">النشرة البريدية</p>
          <p>اشترك في نشرتنا البريدية لتصلك كل عروضنا</p>
        </div>
        <div className="flex-1">
          <form className="flex w-full bg-white text-black rounded-2xl overflow-hidden">
            <input
              type="email"
              placeholder="البريد الإلكتروني"
              className="w-full p-3 outline-none"
            />
            <button type="submit" className="p-3 bg-primary-yellow">
              اشترك
            </button>
          </form>
        </div>
      </div>

      {/* Footer Main */}
      <div className="max-w-7xl mx-auto pt-20 pb-10 flex flex-col md:flex-row justify-between md:gap-10">
        <div className="flex-1">
          {/* Desktop view */}
          <p className="font-bold mb-6 hidden md:block">الأكثر بحثاً</p>
          <div className="hidden md:block">
            {data?.mainCategories?.map((item, i) => (
              <Link
                href={`/${item.id}?name=${item.name}&type=category`}
                key={i}
                className="block mb-3 text-sm hover:text-primary-yellow transition"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Mobile accordion */}
          <div className="md:hidden mb-6 border-b border-white/20">
            <button
              onClick={() => toggleSection(1)}
              className="flex justify-between items-center w-full font-bold py-3"
            >
              <IoIosArrowDown
                className={`transition-transform duration-300 ${
                  openSection === 1 ? "rotate-180" : ""
                }`}
              />
              الأكثر بحثاً
            </button>

            <div
              className={`transition-all duration-500 overflow-hidden ${
                openSection === 1 ? "max-h-[999px]" : "max-h-0"
              }`}
            >
              <div className="pl-3 pb-3 pt-1">
                {data?.mainCategories?.map((item, i) => (
                  <Link
                    href={`/${item.id}?name=${item.name}&type=category`}
                    key={i}
                    className="block mb-3 text-sm hover:text-primary-yellow transition"
                  >
                    {item?.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1">
          {/* Desktop view */}
          <p className="font-bold mb-6 hidden md:block">المنتجات</p>
          <div className="hidden md:block">
            {data?.subCategories?.map((item, i) => (
              <Link
                href={`/${item.id}?name=${item.name}&type=subCategory`}
                key={i}
                className="block mb-3 text-sm hover:text-primary-yellow transition"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Mobile accordion */}
          <div className="md:hidden mb-6 border-b border-white/20">
            <button
              onClick={() => toggleSection(2)}
              className="flex justify-between items-center w-full font-bold py-3"
            >
              <IoIosArrowDown
                className={`transition-transform duration-300 ${
                  openSection === 2 ? "rotate-180" : ""
                }`}
              />
              <p>المنتجات</p>
            </button>

            <div
              className={`transition-all duration-500 overflow-hidden ${
                openSection === 2 ? "max-h-[999px]" : "max-h-0"
              }`}
            >
              <div className="pl-3 pb-3 pt-1">
                {data?.subCategories?.map((item, i) => (
                  <Link
                    href={`/${item._id}?name=${item?.name}&type=subCategory`}
                    key={i}
                    className="block mb-3 text-sm hover:text-primary-yellow transition"
                  >
                    {item?.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <p className="font-bold mb-6">عن متجرنا</p>
          <Link
            href="https://maps.app.goo.gl/8MZALcKFehzbFWjS7"
            className="mb-5 flex gap-2 items-center"
          >
            <IoLocationOutline size={24} />
            <p className="text-sm">
              الإسكندرية: ١٧٨ جمال عبد الناصر ، سيدي بشر
            </p>
          </Link>
          <Link
            href="https://www.google.com/maps/place/Kimo+Store/"
            className="mb-5 flex gap-2 items-center"
          >
            <IoLocationOutline size={24} />
            <p className="text-sm">القاهرة: شارع ٩، الاباجية، المقطم</p>
          </Link>
          <Link href="tel:01142277788" className="mb-5 flex gap-2 items-center">
            <LiaPhoneVolumeSolid size={24} />
            <p className="text-sm">تواصل معنا: 01142277788</p>
          </Link>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-10 pb-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-xs text-center md:text-start">
          <p>&copy; Alrabea Store {new Date().getFullYear()}</p>
          <p>رقم التسجيل الضريبي: 403-932-068</p>
        </div>
        <div className="text-sm">
          <p>انضم لنا على مواقع التواصل الاجتماعية</p>
          <div className="flex gap-4 mt-2 justify-center md:justify-start">
            <Link
              href="https://www.facebook.com/kimostoreegypt/"
              className="p-1.5 bg-gray-300 hover:bg-red-300 transition rounded-full text-primary-blue"
            >
              <FaFacebook size={18} />
            </Link>
            <Link
              href="https://www.instagram.com/kimostoreegypt/"
              className="p-1.5 bg-gray-300 hover:bg-red-300 transition rounded-full text-primary-blue"
            >
              <FaInstagram size={18} />
            </Link>
            <Link
              href="https://www.linkedin.com/company/kimostoreegypt/"
              className="p-1.5 bg-gray-300 hover:bg-red-300 transition rounded-full text-primary-blue"
            >
              <FaLinkedin size={18} />
            </Link>
          </div>
        </div>
      </div>
      <p className="text-center py-2">
        Developed with ❤️ by{" "}
        <Link
          href="https://www.pixelpulse.online/"
          target="_blank"
          className="text-primary-yellow hover:underline"
        >
          Pixel Pulse
        </Link>
      </p>
    </footer>
  );
}

// const links = [
//   {
//     id: 1,
//     title: "الأكثر بحثاً",
//     links: [
//       { title: "كمبيوتر", link: "/category/computer" },
//       { title: "لابتوب", link: "/category/laptop" },
//       { title: "موبايل", link: "/category/mobile" },
//       { title: "كمبيوتر", link: "/category/computer" },
//     ],
//   },
//   {
//     id: 2,
//     title: "المنتجات",
//     links: [
//       { title: "كمبيوتر", link: "/category/computer" },
//       { title: "لابتوب", link: "/category/laptop" },
//       { title: "موبايل", link: "/category/mobile" },
//     ],
//   },
//   {
//     id: 3,
//     title: "الأقسام",
//     links: [
//       { title: "كمبيوتر", link: "/category/computer" },
//       { title: "لابتوب", link: "/category/laptop" },
//       { title: "موبايل", link: "/category/mobile" },
//     ],
//   },
// ];
