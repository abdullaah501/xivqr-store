"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function SideNavLink({ link }) {
  const pathname = usePathname();
  const isActive = pathname === link.href;

  return (
    <div className="relative group">
      {/* Active indicator */}
      {isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500 rounded-r-full shadow-lg shadow-blue-500/50"></div>
      )}

      <Link
        href={link.href}
        className={`
          relative flex items-center w-full p-4 rounded-xl font-medium text-sm
          transition-all duration-300 ease-in-out
          before:absolute before:inset-0 before:rounded-xl before:opacity-0 before:transition-opacity before:duration-300
          hover:before:opacity-100 hover:transform hover:translate-x-1
          ${
            isActive
              ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white font-bold shadow-lg border border-blue-500/20 before:bg-gradient-to-r before:from-blue-600/10 before:to-purple-600/10"
              : "text-slate-300 hover:text-white hover:bg-slate-700/50 before:bg-slate-600/20"
          }
        `}
      >
        <span className="relative z-10 transition-all duration-300">
          {link.title}
        </span>

        {/* Hover glow effect */}
        <div
          className={`
          absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300
          group-hover:opacity-100 blur-sm -z-10
          ${
            isActive
              ? "bg-gradient-to-r from-blue-600/30 to-purple-600/30"
              : "bg-slate-600/30"
          }
        `}
        ></div>
      </Link>
    </div>
  );
}
