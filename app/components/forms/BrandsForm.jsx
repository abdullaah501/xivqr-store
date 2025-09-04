"use client";
import SectionBox from "../layout/SectionBox";
import validator from "validator";
import { useState } from "react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { deleteBrands, saveBrands } from "@/app/actions/productsActions";
import Image from "next/image";
import { upload } from "@/lib/upload";
import useBrands from "@/app/hooks/useBrands";

export default function BrandsForm() {
  const [state, setState] = useState({
    currentPage: 1,
    itemsPerPage: 5,
  });

  const { loading, brands, refetchBrands } = useBrands();

  const { currentPage, itemsPerPage } = state;
  
  const data = brands || [];

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { isDirty, errors, isValid, isSubmitting },
  } = useForm({
    defaultValues: {
      images: [],
    },
  });

  const thumbnail = watch("thumbnail");

  function handleUpload(ev) {
    upload(ev, async ({ url, fileName: cloudId }) => {
      setValue("thumbnail", { cloudId, url });
    });
  }

  async function onSubmit(data) {
    if (isSubmitting) return;

    if (!thumbnail?.cloudId) {
      toast.error("Please upload a thumbnail");
      return;
    }

    const sanitizedData = {
      title: validator.escape(data.title.trim()),
      desc: validator.escape(data.desc.trim()),
    };

    toast.promise(saveBrands({ ...sanitizedData, ...data }), {
      loading: "Saving brand...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error saving brand");
        refetchBrands();
        reset();
        return "Brand saved successfully!";
      },
      error: (err) => err.message || "Error saving brand",
    });
  }

  const handleBrandDelete = async (id) => {
    toast.promise(deleteBrands({ id }), {
      loading: "Deleting brand...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error deleting brand");
        refetchBrands();
        return "Brand deleted!";
      },
      error: (err) => err.message || "Error deleting brand",
    });
  };

  const handlePrevious = () => {
    if (currentPage > 1) updateState({ currentPage: currentPage - 1 });
  };

  const handleNext = () => {
    if (currentPage * itemsPerPage < data.length)
      updateState({ currentPage: currentPage + 1 });
  };

  const displayedBrands = data.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(data?.length / itemsPerPage);

  return (
    <SectionBox className="bg-gradient-to-br from-white via-blue-50 p-8 mt-8 to-indigo-50 border border-blue-100/50 rounded-3xl shadow-xl shadow-blue-100/20 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-t-3xl -m-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="text-3xl">🏷️</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">الماركات / Brands</h2>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-slate-500 text-sm" htmlFor="title">
            اسم الماركة
          </label>
          <input
            id="title"
            type="text"
            placeholder="Nike, Adidas..."
            className="w-full px-4 py-2 rounded-md border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300 focus:outline-none bg-main_bg"
            {...register("title", {
              required: "Brand title is required",
              minLength: { value: 1, message: "Must be at least 1 character" },
              validate: (value) =>
                /^[\p{L}\p{N}\s]+$/u.test(value) ||
                "Only letters and numbers are allowed",
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-slate-500 text-sm" htmlFor="desc">
            وصف الماركة
          </label>
          <input
            id="desc"
            type="text"
            placeholder="Brand for sportswear..."
            autoComplete="off"
            className="w-full px-4 py-2 rounded-md border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300 focus:outline-none bg-main_bg"
            {...register("desc", {
              required: "Description is required",
              minLength: { value: 3, message: "Must be at least 3 characters" },
              validate: (value) =>
                /^[\p{L}\p{N}\s]+$/u.test(value) ||
                "Only letters and numbers are allowed",
            })}
          />
          {errors.desc && (
            <p className="text-red-500 text-sm">{errors.desc.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm text-slate-500 mb-1">
            صورة الماركة
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200"
          />
          {thumbnail?.cloudId && (
            <Image
              src={`/api/upload/proxyImage?key=${encodeURIComponent(
                thumbnail?.cloudId
              )}`}
              alt="preview"
              width={200}
              height={200}
              quality={70}
              className="w-40 mt-3 rounded-md border shadow-sm"
            />
          )}
        </div>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={!isValid || isSubmitting || !isDirty}
            className={`w-full py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition ${
              !isValid || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? "جاري الإضافة..." : "إضافة ماركة"}
          </button>
        </div>
      </form>

      <div className="mt-10 space-y-4">
        <p className="text-center text-lg text-slate-500 font-medium">
          جميع الماركات
        </p>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse bg-slate-200 rounded-lg h-20"
              />
            ))}
          </div>
        ) : displayedBrands.length === 0 ? (
          <p className="text-center text-sm text-slate-400">
            لا توجد ماركات بعد.
          </p>
        ) : (
          <div className="space-y-4">
            {displayedBrands.map((brand) => (
              <div
                key={brand._id}
                className="flex items-center justify-between bg-slate-100 p-4 rounded-xl shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="relative w-12 h-12">
                    <Image
                      src={`/api/upload/proxyImage?key=${encodeURIComponent(
                        brand?.thumbnail?.cloudId
                      )}`}
                      alt="Preview"
                      width={120}
                      height={120}
                      className="mt-3 rounded-md shadow-md"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-black">{brand.title}</p>
                    <p className="text-sm text-slate-500">{brand.desc}</p>
                  </div>
                </div>

                <button
                  className="text-red-500 hover:text-red-700 transition"
                  onClick={() => handleBrandDelete(brand._id)}
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        )}

        {brands.length > 0 && (
          <>
            <div className="flex justify-between mt-6">
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className="py-2 px-4 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 disabled:opacity-50"
              >
                السابق
              </button>
              <button
                onClick={handleNext}
                disabled={currentPage * itemsPerPage >= data.length}
                className="py-2 px-4 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 disabled:opacity-50"
              >
                التالي
              </button>
            </div>
            <p className="text-sm text-center text-slate-500 mt-2">
              الصفحة {currentPage} من {totalPages}
            </p>
          </>
        )}
      </div>
    </SectionBox>
  );
}
