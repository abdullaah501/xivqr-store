"use client";

import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function SpecsAccordion({ specs = [] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full mx-auto bg-white shadow overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full px-5 py-4 bg-gray-100 hover:bg-gray-200 transition"
      >
        <h3 className="text-lg font-bold text-right">مواصفات المنتج</h3>
        <FaChevronDown
          className={`transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[500px] p-5" : "max-h-0 p-0"
        } overflow-hidden text-sm text-gray-700`}
      >
        <ul className="space-y-3">
          {specs.map((spec, index) => (
            <li key={index} className="flex items-center gap-1 ">
              <span className="font-semibold">{spec.key}:</span>
              <span className="text-gray-600">{spec.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
