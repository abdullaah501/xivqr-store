"use client";

import Link from "next/link";

export default function SidebarSection({ section, isOpen, toggle, onClose }) {
  return (
    <div className="border-b pb-2 border-primary-blue ">
      <button
        onClick={toggle}
        className="w-full text-right flex justify-between items-center text-primary-blue font-semibold"
      >
        <span>{section?.name}</span>
        <span className="text-sm">{isOpen ? "▲" : "▼"}</span>
      </button>

      <div
        className={`mt-2 space-y-2 text-sm text-gray-700 overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {section.subCategories.map((link) => (
          <Link
            key={link?._id}
            href={`/categories/${link._id}?name=${encodeURIComponent(
              link.name
            )}&type=subCategory`}
            onClick={onClose}
            className="block pl-4 text-gray-600 hover:text-primary-blue"
          >
            {link?.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
