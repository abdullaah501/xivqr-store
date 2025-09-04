"use client";
import { signIn } from "next-auth/react";

export default function SignInBtn({ title = "Sign In" }) {
  return (
    <button
      type="button"
      onClick={() =>
        signIn("google", {
          callbackUrl: "/",
        })
      }
      className={` text-white bg-[#dd4b39] text-nowrap font-bold rounded-full border-2 py-2.5 px-4 hover:text-white hover:bg-[#dd4b39]/70 transition-colors cursor-pointer`}
    >
      {title}
    </button>
  );
}
