"use client";
import SectionBox from "../layout/SectionBox";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import useTags from "@/app/hooks/useTags";
import { upload } from "@/lib/upload";
import { FaCloudArrowUp } from "react-icons/fa6";
import Image from "next/image";
import { saveUiGallery } from "@/app/actions/productsActions";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";
import { useRef } from "react";

export default function CarouselSection({ gallery }) {
  const refDeletedMedia = useRef([]);

  const {
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      images: gallery || [],
    },
  });

  const images = watch("images", []);

  async function onSubmit(data) {
    if (refDeletedMedia.current.length) {
      await deleteMultipleFromStorage(refDeletedMedia.current);
      refDeletedMedia.current = [];
    }

    toast.promise(saveUiGallery(data?.images), {
      loading: "Saving gallery...",
      success: (res) => {
        if (!res.success)
          throw new Error(res.message || "Error saving gallery");
        return "Gallery saved successfully!";
      },
      error: (err) => err.message || "Error saving gallery",
    });
  }

  function handleUpload(ev) {
    upload(ev, async ({ url, fileName: cloudId }) => {
      setValue(
        "images",
        [
          ...images,
          {
            key: Date.now().toString(),
            cloudId,
            url,
          },
        ],
        { shouldDirty: true }
      );
    });
  }

  async function removeImage(img) {
    setValue(
      "images",
      images.filter((item) => item.key !== img?.key),
      { shouldDirty: true }
    );

    if (img?.cloudId) {
      refDeletedMedia.current.push(img.cloudId);
    }
  }

  return (
    <SectionBox className="bg-gradient-to-br from-white via-blue-50 p-8 mt-8 to-indigo-50 border border-blue-100/50 rounded-3xl shadow-xl shadow-blue-100/20 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-t-3xl -m-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="text-3xl">📸</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">اضافة صورة للمعرض</h2>
              <p className="text-blue-100 mt-2">إدارة معرض الصفحة الرئيسية</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-purple-200 pb-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <FaCloudArrowUp className="text-white text-xl" />
            </div>
            <h4 className="text-xl font-bold text-gray-800">صور المعرض</h4>
          </div>

          <div>
            <label
              htmlFor="product-img-input"
              className="border-3 border-dashed border-purple-300 rounded-xl p-8 flex flex-col items-center justify-center gap-4 text-purple-600 cursor-pointer hover:bg-purple-50 hover:border-purple-400 transition-all group"
            >
              <FaCloudArrowUp className="text-4xl group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <span className="text-lg font-semibold">اضغط لإضافة صور</span>
                <p className="text-sm text-purple-500 mt-1">
                  PNG, JPG, GIF حتى 10MB
                </p>
              </div>
            </label>
            <input
              id="product-img-input"
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 col-span-full">
                  {images.map((img, i) => (
                    <div
                      key={img.key || i}
                      onClick={() =>
                        removeImage({ key: img.key, cloudId: img?.cloudId })
                      }
                      className="relative aspect-square rounded overflow-hidden cursor-pointer hover:ring-2 hover:ring-red-500 transition-all"
                    >
                      <Image
                        src={`/api/upload/proxyImage?key=${encodeURIComponent(
                          img.cloudId
                        )}`}
                        alt={`img${i}`}
                        width={224}
                        height={224}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="w-full py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "جاري الإضافة..." : "حفظ الصور"}
          </button>
        </div>
      </form>
    </SectionBox>
  );
}
