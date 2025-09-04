"use client";
import { useEffect, useRef, useState } from "react";
import { currencyFormat } from "@/app/utils/currencyFormat";
import Image from "next/image";
import { FaMinus, FaPlus, FaTrash } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { useCartStore } from "@/app/store/productStore";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useCart } from "@/app/hooks/useCart";
import toast from "react-hot-toast";
import useUpdateCartItems from "@/app/hooks/useUpdateCartItems";
import Link from "next/link";

export default function Cart({ userId }) {
  const products = useCartStore((state) => state.cart);
  const updateCartItems = useUpdateCartItems();

  const {
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    updateQuantity,
    getTotalItems,
    getTotalPrice,
    isInCart,
    getItemQuantity,
    getCartInvoiceMessage,
  } = useCart();

  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");

  const safeProducts = Array.isArray(products) ? products.filter(Boolean) : [];

  const { refetch: refetchCart } = useQuery({
    queryKey: [
      "cart",
      safeProducts
        ?.filter(Boolean)
        .map(
          (p) =>
            `${p.key ?? "noKey"}-${p.quantity ?? 0}-${p.price ?? 0}-${
              p.discount ?? 0
            }`
        )
        .join("|"),
    ],
    queryFn: async () => {
      if (!userId) {
        const res = await api.post("/cart/checkCart", {
          cart: {
            products: products.map((p) => ({
              key: p.key,
              productId: p.productId,
              color: p.color ?? null,
              size: p.size ?? null,
              price: p.price < 0 ? 0 : p.price,
              discount: p.discount < 0 ? 0 : p.discount,
              quantity: p.stock < 0 ? 0 : p.stock,
            })),
          },
        });

        if (!res.data.success) {
          throw new Error(res.data.message || "Error fetching cart items");
        }

        return res.data.data;
      } else {
        const { data } = await api.get(`/cart/getCart`, {
          params: { userId },
        });

        return Array.isArray(data?.data) ? data?.data : [];
      }
    },
    enabled: false,
    refetchOnWindowFocus: false,
    refetchInterval: 0,
  });

  useEffect(() => {
    if (products.length > 0) {
      refetchCart().then((res) => {
        toast.success("Cart updated successfully");
        updateCartItems(res?.data, !!userId);
      });
    }
  }, [products.length]);

  // فلترة المنتجات للحصول على المتاحة فقط
  // const availableProducts = safeProducts.filter(product => product.status === 'available');

  const handleSubmitNotes = () => {
    toast.success("Order notes saved successfully");
  };

  const handleCheckout = () => {
    const invoiceMessage = getCartInvoiceMessage(notes || "لا توجد ملاحظات");
    const whatsappUrl = `https://wa.me/201092192696?text=${encodeURIComponent(
      invoiceMessage
    )}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="max-w-[1500px] mx-auto px-4 mt-6 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">عربة مشترياتي</h1>
        {products?.length > 0 && (
          <button
            className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors font-medium"
            onClick={clearCart}
          >
            <FaTrash className="text-sm" />
            إفراغ العربة
          </button>
        )}
      </div>

      {safeProducts?.length > 0 ? (
        <div className="flex gap-6 flex-col lg:flex-row">
          {/* Products Section */}
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Desktop Header */}
            <div className="hidden md:flex px-6 py-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700">
              <div className="flex-1">المنتج</div>

              <div className="w-44 text-center">الإجمالي</div>
              <div className="w-16"></div>
            </div>

            {/* Product Items */}
            <div className="space-y-2 py-3 px-2 divide-gray-200">
              {safeProducts.map((product) => (
                <div
                  key={product.key || product?._id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 hover:shadow-md hover:scale-101 transition-shadow"
                >
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Product Image */}
                    <div className="w-24 h-24 md:w-28 md:h-28 flex-shrink-0 mx-auto md:mx-0">
                      {product?.image?.cloudId ? (
                        <Image
                          src={`/api/upload/proxyImage?key=${encodeURIComponent(
                            product?.image?.cloudId
                          )}`}
                          alt={product.title}
                          width={112}
                          height={112}
                          className="w-full h-full rounded-xl object-cover border border-gray-100"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
                          <span className="text-gray-400 text-sm">صورة</span>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          {product.brand && (
                            <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">
                              {product.brand}
                            </p>
                          )}
                          <h3 className="font-bold text-gray-800 text-base md:text-lg line-clamp-2 mb-2">
                            {product.title}
                          </h3>

                          {/* Variants */}
                          <div className="flex flex-wrap gap-2 mb-3">
                            {product.color?.title && (
                              <div className="gap-2">
                                <span className="flex gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-medium">
                                  اللون: {product.color.title}
                                  <span
                                    className="block items-center  w-6 h-6 rounded-full"
                                    style={{
                                      backgroundColor: product.color.hex,
                                    }}
                                    title={product.color.title}
                                    aria-label={product.color.title}
                                    role="img"
                                  ></span>
                                </span>
                              </div>
                            )}
                            {product.size?.title && (
                              <span className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-medium">
                                المقاس: {product.size.title}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() =>
                            removeFromCart(
                              product.productId,
                              product.color,
                              product.size
                            )
                          }
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors border border-transparent hover:border-red-200"
                          title="إزالة من العربة"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>

                      {/* Price, Quantity & Total Row */}
                      <div className="flex items-center justify-between gap-4 pt-3 border-t border-gray-100 flex-wrap">
                        {/* Unit Price */}
                        <div className="text-center flex-1">
                          <p className="text-xs text-gray-500 mb-1">
                            سعر الوحدة
                          </p>
                          <p className="font-semibold text-gray-800">
                            {currencyFormat(
                              product.price ?? product?.basePrice
                            )}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="text-center flex-1">
                          <p className="text-xs text-gray-500 mb-1">الكمية</p>
                          <div className="flex items-center justify-center">
                            <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden bg-white">
                              <button
                                className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                disabled={product.quantity === 1}
                                onClick={() => {
                                  if (product.quantity > 1) {
                                    decreaseQuantity(
                                      product.productId,
                                      product.color,
                                      product.size
                                    );
                                  }
                                }}
                              >
                                <FaMinus className="text-xs text-gray-600" />
                              </button>
                              <span className="px-4 py-2 font-bold text-gray-800 min-w-[50px] text-center border-x border-gray-200">
                                {product?.quantity && !isNaN(product.quantity)
                                  ? product.quantity
                                  : 1}
                              </span>
                              <button
                                className="p-2 hover:bg-gray-50 transition-colors"
                                onClick={() => {
                                  increaseQuantity(
                                    product.productId,
                                    product.color,
                                    product.size
                                  );
                                }}
                              >
                                <FaPlus className="text-xs text-gray-600" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Total Price */}
                        <div className="text-center flex-1">
                          <p className="text-xs text-gray-500 mb-1">الإجمالي</p>
                          <div className="font-bold text-lg">
                            {product?.discount ? (
                              <div className="flex flex-col items-center">
                                <span className="text-red-500 line-through text-xs mb-1">
                                  {currencyFormat(
                                    (product.price ?? product?.basePrice) *
                                      product.quantity
                                  )}
                                </span>
                                <span className="text-blue-600">
                                  {currencyFormat(
                                    (product.price ?? product?.basePrice) *
                                      (1 - product.discount / 100) *
                                      product.quantity
                                  )}
                                </span>
                              </div>
                            ) : (
                              <span className="text-blue-600">
                                {currencyFormat(
                                  (product.price ?? product?.basePrice) *
                                    product.quantity
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:w-80 w-full">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
              {/* Summary Header */}
              <div className="bg-gradient-to-r from-blue-500 to-orange-600 text-white p-6">
                <h2 className="text-xl font-bold text-center">ملخص الطلب</h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Items Count */}
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600">عدد المنتجات</span>
                  <span className="font-bold text-lg">{getTotalItems()}</span>
                </div>

                {/* Total Price */}
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-gray-600">الإجمالي</span>
                  <span className="font-bold text-xl text-blue-600">
                    {currencyFormat(getTotalPrice())}
                  </span>
                </div>

                {/* Order Notes Accordion */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div
                    className="flex justify-between items-center p-4 cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                    onClick={() => setShowNotes(!showNotes)}
                  >
                    <span className="font-medium text-gray-700">
                      تعليمات الطلب
                    </span>
                    <IoIosArrowDown
                      className={`transform transition-transform duration-300 text-gray-500 ${
                        showNotes ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      showNotes ? "max-h-60" : "max-h-0"
                    }`}
                  >
                    <div className="p-4 border-t border-gray-200">
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="اكتب أي ملاحظات أو تعليمات خاصة للطلب..."
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm resize-none h-24 focus:ring-2 ring-blue-400 focus:border-transparent"
                      />
                      <button
                        onClick={handleSubmitNotes}
                        className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        حفظ الملاحظات
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tax Notice */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 text-center leading-relaxed">
                    السعر غير شامل قيمة الضريبة المضافة
                    <br />
                    يتم احتساب قيمة الشحن عند السداد
                  </p>
                </div>

                {/* Checkout Button */}

                <div className="flex flex-col gap-2">
                  <button
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white text-lg font-bold hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                    type="button"
                    onClick={handleCheckout}
                  >
                    إتمام الطلب عبر واتساب
                  </button>

                  <Link
                    href="tel:01092192696"
                    className="w-full text-center py-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white text-lg font-bold hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                    type="button"
                  >
                    إتصل بنا
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          {/* Animated Shopping Cart Icon */}
          <div className="relative mb-8">
            <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center shadow-lg">
              <svg
                className="w-16 h-16 text-gray-400 animate-bounce"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m0 0H17M9 19.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM20 19.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"
                />
              </svg>
            </div>
            {/* Floating dots around cart */}
            <div className="absolute -top-2 -right-2 w-3 h-3 bg-blue-400 rounded-full animate-ping"></div>
            <div
              className="absolute -bottom-2 -left-2 w-2 h-2 bg-purple-400 rounded-full animate-ping"
              style={{ animationDelay: "0.5s" }}
            ></div>
            <div
              className="absolute top-1/2 -right-4 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping"
              style={{ animationDelay: "1s" }}
            ></div>
          </div>

          {/* Main Message */}
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
            عربة مشترياتك فارغة
          </h2>

          {/* Subtitle */}
          <p className="text-gray-600 text-lg mb-8 max-w-md">
            لا توجد منتجات في عربة التسوق الخاصة بك. ابدأ في التسوق واختر
            منتجاتك المفضلة!
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Link
              href={"/"}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 hover:scale-105 shadow-lg"
            >
              تسوق الآن
            </Link>
            <Link
              href={"/categories"}
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-bold py-3 px-8 rounded-full transition-all duration-300 hover:scale-105"
            >
              تصفح الفئات
            </Link>
          </div>

          {/* Features Icons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl">
            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">جودة مضمونة</h3>
              <p className="text-sm text-gray-600 text-center">
                منتجات عالية الجودة
              </p>
            </div>

            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">شحن سريع</h3>
              <p className="text-sm text-gray-600 text-center">
                توصيل في 2-5 أيام
              </p>
            </div>

            <div className="flex flex-col items-center p-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">ضمان الإرجاع</h3>
              <p className="text-sm text-gray-600 text-center">
                إرجاع مجاني خلال 30 يوم
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
