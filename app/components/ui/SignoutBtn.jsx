"use client";
import { signOut } from "next-auth/react";
import { IoLogOutOutline } from "react-icons/io5";

export default function SignOutBtn({ title = "Sign Out", onClose }) {
  return (
    <button
      type="button"
      onClick={() => {
        signOut("google", {
          callbackUrl: "/",
        });
        onClose && onClose();
      }}
      className="group relative flex w-fit items-center gap-1 overflow-hidden bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border border-red-300/30 text-red-700 font-semibold py-2 px-4 rounded-xl hover:from-red-500 hover:to-pink-500 hover:text-white hover:border-red-400/50 transition-all duration-300 shadow-lg hover:shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <IoLogOutOutline className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
      <span>{title}</span>
      <div className="absolute inset-0 bg-gradient-to-r from-red-600/0 to-pink-600/0 group-hover:from-red-600/20 group-hover:to-pink-600/20 transition-all duration-300" />
    </button>
  );
}
