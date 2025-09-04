import Image from "next/image";
import { GoDotFill } from "react-icons/go";
import { BsCart2 } from "react-icons/bs";
import { currencyFormat } from "@/app/utils/currencyFormat";
import Link from "next/link";
import { FaPenToSquare, FaTrash } from "react-icons/fa6";
import getSourceLogo from "@/lib/getSourceLogo";
import { useSession } from "next-auth/react";
import { useCart } from "../hooks/useCart";
import mapProductToCartItem from "../utils/mapProductToCartItem";

export default function ProductCard({
  product,
  inDash,
  handleDelete,
  updateState,
  handleReport,
}) {
  const { data } = useSession();

  const { addToCart } = useCart();

  return (
    <div className="px-4 py-8 min-h-80 w-full h-full border-[0.5px] border-border-gray flex flex-col justify-between relative">
      {product?.discount > 0 ? (
        <span className="text-white absolute top-1.5 right-0 text-xs rounded-l px-2 py-0.5 bg-red-600">
          وفر حتي {currencyFormat((product?.price * product?.discount) / 100)}
        </span>
      ) : null}
      <div>
        <Link href={`/product/${product?.slug}`} className="block">
          <div className="flex justify-center overflow-clip rounded max-w-full max-h-[280px] min-w-full min-h-[280px]">
            {product?.embed ? (
              <img
                src={product?.images[0]?.url}
                alt={product?.title}
                className="object-cover h-full w-full object-center bg-white"
              />
            ) : (
              <Image
                src={`/api/upload/proxyImage?key=${encodeURIComponent(
                  product?.images[0]?.cloudId
                )}`}
                width={150}
                height={300}
                alt={product?.title}
                className="w-full min-h-full object-contain"
              />
            )}
          </div>
        </Link>

        <div className="w-full flex items-center justify-between">
          <Link
            href={`/brand/${product?.brand?._id}?name=${product?.brand?.title}`}
            className="mb-2 mt-4 font-semibold text-primary-gray line-clamp-2 text-sm hover:underline"
          >
            {product?.brand?.title}
          </Link>

          {product?.embed && (
            <div className="w-fit h-fit font-semibold ">
              {getSourceLogo(product?.source)}
            </div>
          )}
        </div>

        <Link
          href={`/product/${product?.slug}`}
          className="mb-2 mt-4 text-sm font-semibold text-primary-gray line-clamp-2"
        >
          {product?.title}
        </Link>

        <div className="text-primary-gray text-[19px] font-bold">
          {product?.discount ? (
            <div className="flex flex-col">
              <span className="text-red-500 line-through text-xs mb-1">
                {currencyFormat(product.price ?? product?.basePrice)}
              </span>
              <span className="text-green-600">
                {currencyFormat(
                  (product.price ?? product?.basePrice) *
                    (1 - product.discount / 100)
                )}
              </span>
            </div>
          ) : (
            <span>{currencyFormat(product.price ?? product?.basePrice)}</span>
          )}
        </div>

        <p className="flex items-center gap-1 text-sm mt-2 text-primary-green font-semibold">
          <GoDotFill /> في المخزن
        </p>
      </div>

      {inDash ? (
        <div className="w-full flex justify-between items-center mt-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Edit"
              onClick={(e) => {
                e.preventDefault();

                updateState({ currentProduct: product, editIsOpen: true });
              }}
            >
              <FaPenToSquare className="size-4" />
            </button>

            <button
              type="button"
              aria-label="Delete"
              onClick={(e) => {
                e.preventDefault();

                handleDelete(product?._id);
              }}
            >
              <FaTrash className="size-4" />
            </button>
          </div>

          <button
            type="button"
            className="font-thin text-sm z-50 text-slate-400 cursor-pointer"
            aria-label="remove"
            onClick={(e) => {
              e.preventDefault();
              handleReport(product?._id, !product?.approved);
            }}
          >
            {product?.approved ? "close" : "open"}
          </button>
        </div>
      ) : product?.variants?.length > 0 ? (
        <Link
          href={`/product/${product?.slug}`}
          className="flex items-center font-bold bg-semi-blue w-full gap-1 justify-center py-1 px-2 rounded md:text-sm text-xs text-white transition-colors mt-2 hover:bg-semi-blue/70"
        >
          الخيارات المتاحة
        </Link>
      ) : (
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
          className="flex items-center font-bold bg-semi-blue w-full gap-1 justify-center py-1 px-2 rounded md:text-sm text-xs text-white transition-colors mt-2 hover:bg-semi-blue/70"
        >
          <BsCart2 />
          إضافة إلي عربة التسوق
        </button>
      )}
    </div>
  );
}
