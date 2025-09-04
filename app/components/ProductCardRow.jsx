import Image from "next/image";
import React from "react";
import { GoDotFill } from "react-icons/go";
import { BsCart2 } from "react-icons/bs";
import { currencyFormat } from "@/app/utils/currencyFormat";
import Link from "next/link";
import { useCart } from "../hooks/useCart";
import mapProductToCartItem from "../utils/mapProductToCartItem";
import { useSession } from "next-auth/react";

export default function ProductCardRow({ product }) {
  const { data } = useSession();
  const { addToCart } = useCart();

  return (
    <Link
      href={`/product/${product?.slug}`}
      className="px-4 py-8 w-full flex gap-3 items-center border-border-gray border-l"
    >
      <div className="flex justify-center items-center rounded md:min-w-48 size-32 overflow-clip md:size-auto">
        <Image
          src={`/api/upload/proxyImage?key=${encodeURIComponent(
            product?.images[0]?.cloudId
          )}`}
          width={150}
          height={300}
          alt={product?.title}
          className="w-full min-h-full max-h-32  object-contain"
        />
      </div>
      <div className="flex justify-between md:flex-row flex-col flex-1 items-center">
        <div className="max-w-96">
          <p className="mb-2 mt-4 text-sm font-semibold line-clamp-1 text-primary-gray">
            {product.title}
          </p>
          <p className="text-primary-gray text-[19px] font-bold">
            {currencyFormat(product.price)}
          </p>
          <p className="flex items-center gap-1 text-sm mt-2 text-primary-green font-semibold">
            <GoDotFill /> في المخزن
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            addToCart(
              mapProductToCartItem(
                { ...product, quantity: 1, stock: product.quantity },
                {}
              ),
              data?.user?.id
            );
          }}
          className="md:w-fit w-full flex items-center font-bold bg-semi-blue gap-1 justify-center py-1 px-2 rounded md:text-sm text-xs text-white transition-colors mt-2 hover:bg-semi-blue/70"
        >
          <BsCart2 />
          إضافة إلي عربة التسوق
        </button>
      </div>
    </Link>
  );
}
