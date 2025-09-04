"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import validator from "validator";

async function fetchProduct(url) {
  const res = await fetch("/api/outProduct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!res.ok) {
    throw new Error("فشل في الحصول على المنتج.");
  }

  return res.json();
}

export default function ProductOutSec({ setValue, setActiveTab, setDataOut }) {
  const [url, setUrl] = useState("");

  const {
    mutate,
    data: product,
    isPending,
    isError,
    error,
  } = useMutation({ mutationFn: fetchProduct });

  function handleSubmit(e) {
    e.preventDefault();

    mutate(url, {
      onSuccess: (data) => {
        setValue({
          title: data?.title || "",
          price: data?.price || "",
          desc: data?.description || "",
          url,
          source: data?.source || "out",
          currency: data.currency || "EGP",
          images: [
            {
              key: Date.now().toString(),
              url: data?.image,
            },
          ],
        });
        setDataOut(true);
      },
      onError: (error) => {
        console.error("Error fetching product:", error);
      },
    });
  }

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 space-y-6 max-w-2xl mx-auto border border-gray-200">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Input Field */}
        <div className="relative rounded-full border-2 transition focus-within:border-violet-500">
          <input
            className="w-full px-5 py-3 rounded-full bg-white text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
            type="text"
            placeholder="أدخل رابط المنتج"
            value={url}
            onChange={(e) =>
              setUrl(
                validator.isURL(e.target.value) ? e.target.value : "invalid url"
              )
            }
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3 rounded-full font-semibold text-white transition-all duration-300 ease-in-out bg-gradient-to-tr from-pink-500 to-violet-600 hover:opacity-90 disabled:opacity-70"
          disabled={isPending}
        >
          {isPending ? "تحميل..." : "جلب المنتج"}
        </button>
      </form>

      {/* Error Message */}
      {isError && (
        <p className="text-red-500 text-sm text-center">{error.message}</p>
      )}

      {/* Product Preview */}
      {product && (
        <div className="mt-6 border-t pt-6 space-y-4">
          <h2 className="text-xl font-bold text-gray-800 line-clamp-2">
            {product.title}
          </h2>

          {product.image && (
            <div className="w-48 h-48 overflow-hidden rounded-lg shadow">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-contain bg-white"
              />
            </div>
          )}

          <p className="text-lg text-green-600 font-semibold">
            {product.price} {product.currency}
          </p>

          {product.description && (
            <p className="text-sm text-gray-700 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="pt-4 border-t">
            <span className="block text-sm text-slate-500 mb-3">
              تابع إدخال باقي التفاصيل من {product.source}
            </span>
            <button
              onClick={() => setActiveTab("tab1")}
              className="w-full py-2 rounded-full text-white bg-violet-600 hover:bg-violet-700 transition"
            >
              المتابعة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
