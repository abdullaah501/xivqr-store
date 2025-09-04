"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ children , disabled, className = "" }) {
  const { pending } = useFormStatus();
  
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className={
        "bl-bg disabled:bg-opacity-50 disabled:cursor-not-allowed text-white disabled:text-gray-200 py-2 px-4 mx-auto w-full flex gap-2 items-center justify-center " +
        className
      }
    >
      {pending && <span>Saving...</span>}
      {!pending && children}
    </button>
  );
}
