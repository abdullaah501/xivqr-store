import Link from "next/link";
import React from "react";
import { IoIosArrowRoundBack } from "react-icons/io";

export default function ProductsHeader({ title, link }) {
  return (
    <div className="flex justify-between items-center p-2 py-4 bg-primary-blue">
      <div className="w-11/12 mx-auto flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        {link && (
          <Link
            href={`${link}`}
            className="text-white font-semibold group transition-transform duration-300 hover:-translate-x-6 flex items-center gap-2"
          >
            عرض الكل{" "}
            <span className=" opacity-0 transition-opacity group-hover:opacity-100">
              <IoIosArrowRoundBack size={22} />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
