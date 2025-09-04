"use client";

import Link from "next/link";
import { MdPayments } from "react-icons/md";
import { MdShoppingCart } from "react-icons/md";

export default function BuyItButton({ theme, onlyPay, addToCart, onSubmit, url }) {

  return (
    <div className="w-full flex justify-between gap-3 h-11 mt-4 mb-2">
      {
        url ? (
          <Link
            href={url}
            target="_blank"
            style={{
              "--btn-background-color": theme?.bgColor,
              "--btn-hover-background-color": theme?.bgColorHover,
              "--btn-shadow-color": theme?.shadowColor,
              "--btn-radius": theme?.rounded,
              "--btn-text-color": theme?.textColor,
              "--btn-border": theme?.border,
            }}  
            className={`w-full flex justify-center items-center gap-2 rounded-md font-semibold ${theme?.mainClass}`}
          >
            <MdShoppingCart size={20} />
            Go to source store
          </Link>
        ) : (
          <>
          <button
        type="button"
        className={`${theme?.mainClass} text-xs  py-2 text-nowrap h-full`}
        style={{
          "--btn-background-color": theme?.bgColor,
          "--btn-hover-background-color": theme?.bgColorHover,
          "--btn-shadow-color": theme?.shadowColor,
          "--btn-radius": theme?.rounded,
          "--btn-text-color": theme?.textColor,
          "--btn-border": theme?.border,
        }}
        onClick={onSubmit}
      >
        <MdPayments className="text-xl mr-1" />
        Buy Now
      </button>

      {!onlyPay &&
        (<button
          type="button"
          className={`${theme?.mainClass} text-xs text-nowrap h-full`}
          style={{
            "--btn-background-color": theme?.bgColor,
            "--btn-hover-background-color": theme?.bgColorHover,
            "--btn-shadow-color": theme?.shadowColor,
            "--btn-radius": theme?.rounded,
            "--btn-text-color": theme?.textColor,
            "--btn-border": theme?.border,
          }}
          onClick={addToCart}
        >
          <MdShoppingCart className="text-xl mr-1" />
          Add to Cart
        </button>)}
          </>
        )
      }
    </div>
  );
}
