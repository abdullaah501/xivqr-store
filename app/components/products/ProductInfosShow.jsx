"use client";

import React, { useState, useEffect } from "react";
import ZoomGallery from "../ZoomGallery";
import { currencyFormat } from "@/app/utils/currencyFormat";
import { GoDotFill } from "react-icons/go";
import { FaMinus, FaPlus } from "react-icons/fa6";
import { FiShoppingBag, FiTruck } from "react-icons/fi";
import SpecsAccordion from "../SpecsAccordion";
import ReturnPolicyAccordion from "../ReturnPolicyAccordion";
import Link from "next/link";
import addToLatestViewed from "@/lib/addToLatestViewed";
import RecommendedProductsSection from "../RecommendedProductsSection";
import mapProductToCartItem from "@/app/utils/mapProductToCartItem";
import { useCart } from "@/app/hooks/useCart";

export default function ProductInfosShow({ product: stringifiedProduct }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const { addToCart, getCartInvoiceMessage } = useCart();

  const product = JSON.parse(stringifiedProduct).data;

  addToLatestViewed(product?._id);

  const selectedType = selectedVariant?.size?.type;

  const dimensionFields = [
    { name: "chest", label: "عرض الصدر", show: selectedType === "clothing" },
    { name: "waist", label: "محيط الخصر", show: selectedType === "clothing" },
    { name: "height", label: "الطول", show: selectedType === "clothing" },
    { name: "length", label: "الطول الكلي", show: selectedType !== "food" },
    {
      name: "weight",
      label: "الوزن",
      show: selectedType === "food" || selectedType === "electronics",
    },
    { name: "volume", label: "الحجم", show: selectedType === "food" },
  ];

  // ✅ Automatically select the first variant if available
  useEffect(() => {
    if (product?.variants?.length > 0 && !selectedVariant) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product?.variants, selectedVariant]);

  const handleVariantClick = (variant) => {
    setSelectedVariant(variant);
  };

  const handleAddToCart = () => {
    if (!selectedVariant && product?.variants?.length > 0) {
      alert("اختر خيارًا أولاً");
      return;
    }

    const cartItem = mapProductToCartItem(
      { ...product, quantity: quantity, stock: product.quantity },

      selectedVariant
        ? { size: selectedVariant?.size, color: selectedVariant?.color }
        : {}
    );

    addToCart(cartItem);
  };
  const handleBuyNow = () => {
    const cartItem = mapProductToCartItem(
      { ...product, quantity: quantity, stock: product.quantity },

      selectedVariant
        ? { size: selectedVariant?.size, color: selectedVariant?.color }
        : {}
    );
    const invoiceMessage = getCartInvoiceMessage(
      cartItem?.key,
      cartItem?.color,
      cartItem?.size
    );

    const whatsappUrl = `https://wa.me/201092192696?text=${encodeURIComponent(
      invoiceMessage
    )}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="max-w-[1500px] mx-auto text-primary-gray">
      <div className="flex lg:flex-row flex-col md:gap-6 p-2 md:p-6">
        <ZoomGallery images={product?.images} />

        <div className="md:border-[0.5px] border-border-gray w-full p-7 flex-1">
          <div className="border-b border-border-gray pb-5">
            <h2 className="text-3xl font-semibold mb-4">{product?.title}</h2>
            <div className="flex items-center justify-between">
              <Link
                href={`/brand/${product?.brand?._id}?name=${product?.brand?.title}`}
                className="text-sm hover:underline"
              >
                {product?.brand?.title}
              </Link>

              {product?.discount && (
                <span className="bg-red-500 text-white py-1 px-2 rounded text-sm">
                  وفر حتي {product?.discount}%
                </span>
              )}
            </div>
          </div>

          {product?.variants?.length > 0 && (
            <>
              <div className="mt-4">
                <span className="font-semibold">الخيارات</span>
                <div className="flex gap-2 mt-2">
                  {product.variants.map((variant) => (
                    <button
                      type="button"
                      key={variant?.color?._id + variant.name}
                      onClick={() => handleVariantClick(variant)}
                      className={`p-2 border rounded transition-colors ${
                        selectedVariant?.name === variant.name
                          ? "border-primary-gray border-2 bg-primary-gray/10"
                          : "border-border-gray"
                      }`}
                    >
                      {variant.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mt-2 flex items-center justify-between">
                  اللون: {selectedVariant?.color?.title}{" "}
                  <span
                    className="size-6 inline-block rounded-full shadow-lg hover:scale-105 transition-transform hover:shadow-2xl"
                    style={{ backgroundColor: selectedVariant?.color?.hex }}
                  />
                </p>
                <p className="mt-2"> {selectedVariant?.size?.title}: {selectedVariant?.size?.desc}</p>
                {dimensionFields.map((field) =>
                  selectedVariant?.size?.dimensions?.[field.name] !== undefined ? (
                    <div key={field.name} className="mt-2">
                      {field.show && (
                        <p key={field.name}>
                          {field.label}:{" "}
                          {selectedVariant?.size?.dimensions?.[field.name]}
                        </p>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            </>
          )}

          <div className="py-8 text-2xl font-bold flex items-center gap-2">
            <span>
              {currencyFormat(
                (product?.discount
                  ? product?.variants?.length > 0
                    ? selectedVariant?.price * (1 - product?.discount / 100)
                    : product?.price * (1 - product?.discount / 100)
                  : product?.variants?.length > 0
                  ? selectedVariant?.price
                  : product?.price) * quantity
              )}
            </span>
            {product?.discount ? (
              <span className="text-red-500 line-through text-lg">
                {currencyFormat(
                  (product?.variants?.length > 0
                    ? selectedVariant?.price
                    : product?.price) * quantity
                )}
              </span>
            ) : null}
          </div>

          <div>
            <p className="flex items-center gap-1 text-sm mt-2 text-primary-green font-bold">
              <GoDotFill /> متوفر
            </p>
          </div>

          <div className="mt-6 flex justify-between items-center">
            <span className="block mb-2 font-semibold">الكمية:</span>
            <div className="flex border w-max rounded overflow-hidden">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="px-4 py-2 cursor-pointer disabled:cursor-not-allowed border-l disabled:opacity-50"
                disabled={quantity <= 1}
              >
                <FaMinus />
              </button>
              <input
                type="number"
                className="p-2 w-16 text-lg text-center font-semibold bg-white appearance-none outline-0 "
                value={quantity}
                min={1}
                max={
                  selectedVariant?.quantity === 0
                    ? null
                    : selectedVariant?.quantity
                }
                onChange={(e) => setQuantity(Number(e.target.value))}
                aria-controls="product-quantity"
              />

              <button
                onClick={() =>
                  setQuantity((prev) =>
                    !product?.variants?.length
                      ? prev + 1
                      : selectedVariant?.quantity === 0
                      ? prev + 1
                      : prev < selectedVariant?.quantity
                      ? prev + 1
                      : prev
                  )
                }
                disabled={
                  product?.variants?.length
                    ? selectedVariant?.quantity !== 0 &&
                      quantity >= selectedVariant?.quantity
                    : false
                }
                className="px-4 py-2 cursor-pointer border-r disabled:cursor-not-allowed border-l disabled:opacity-50"
              >
                <FaPlus />
              </button>
            </div>
          </div>

          <div className="flex justify-between flex-col md:flex-row-reverse md:items-center text-white gap-3 mt-10">
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-primary-blue hover:bg-primary-blue/70 py-3 font-bold rounded-lg transition-colors"
            >
              اشتر الأن
            </button>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-secondary-blue hover:bg-secondary-blue/70 py-3 font-bold rounded-lg transition-colors"
            >
              أضف الي العربة
            </button>
          </div>

          <div className="text-sm mt-6">
            <p className="flex items-center gap-2 mb-2">
              <FiTruck size={22} color="#1e2d7e" />
              توصيل لباب المنزل خلال ٢ - ٥ أيام عمل، تحقق من اتفاقية الشحن
            </p>
            <p className="flex items-center gap-2">
              <FiShoppingBag size={22} color="#1e2d7e" />
              <span className="text-primary-green">يمكنك إستلام طلبك</span> من
              أقرب فرع لك
            </p>
          </div>
        </div>
      </div>

      <div className="mb-10 md:p-6">
        {product?.features?.length > 0 ? (
          <SpecsAccordion specs={product?.features} />
        ) : null}
        <ReturnPolicyAccordion />
      </div>

      <RecommendedProductsSection
        recommendedProdsData={{
          categoryId: product?.categoryId?._id,
          subCategoryId: product?.subCategoryId,
          brandId: product?.brand?._id,
          productId: product?._id,
        }}
      />
    </div>
  );
}
