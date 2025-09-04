"use client";
import SectionBox from "../layout/SectionBox";
import validator from "validator";
import { useState } from "react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { deleteColors, saveColors } from "@/app/actions/productsActions";
// import useColors from "@/hooks/useColors";
import { HiMiniPaintBrush } from "react-icons/hi2";
import { useQuery } from "@tanstack/react-query";
import sanitizedInput from "@/app/utils/sanitizedInput";
import useColors from "@/app/hooks/useColors";

export default function ColorsForm() {
  const [state, setState] = useState({
    currentPage: 1,
    itemsPerPage: 5,
    deleting: false,
  });

 const { loading, colors, refetchColors } = useColors();


  const { currentPage, itemsPerPage, deleting } = state;
  const data = colors || [];

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, errors, isValid, isSubmitting },
  } = useForm();

  const color = watch("hex");
// refetchColors({ throwOnError: true   });

  async function onSubmit(data) {
    const sanitizedData = {
      title: validator.escape(data.title.trim()),
      hex: validator.escape(data.hex.trim()),
    };

    toast.promise(saveColors({ ...sanitizedData }), {
      loading: "Saving color...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error saving color");
        refetchColors();
        reset();
        return "Color saved successfully!";
      },
      error: (err) => err.message || "Error saving color",
    });
  }

  const handleColorDelete = async (id) => {
    updateState({ deleting: true });
    toast.promise(deleteColors({ id }), {
      loading: "Deleting color...",
      success: (res) => {
        if (!res.success)
          throw new Error(res.message || "Error deleting color");
        refetchColors();
            updateState({ deleting: false });

        return "Color deleted!";
      },
      error: (err) => err.message || "Error deleting color",
    });
  };

  const handlePrevious = () => {
    if (currentPage > 1) updateState({ currentPage: currentPage - 1 });
  };

  const handleNext = () => {
    if (currentPage * itemsPerPage < data.length)
      updateState({ currentPage: currentPage + 1 });
  };

  const displayedColors = data?.slice(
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
                      <span className="text-3xl">🎨</span>
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold">الألوان</h2>
                    </div>
                  </div>
                </div>

        <div className="space-y-2">
          <label className="text-slate-500 text-sm" htmlFor="title">
            اسم اللون:
          </label>
          <input
            id="title"
            type="text"
            placeholder="green, blue..."
            className="w-full px-4 py-2 rounded-md border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300 focus:outline-none bg-main_bg"
            {...register("title", {
              required: "Color title is required",
              minLength: { value: 1, message: "Must be at least 1 character" },
              validate: (value) => sanitizedInput(value),
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}
        </div>

        <div className="flex items-center relative gap-2 col-span-full text-gray-700">
          <span>اللون:</span>

          <label
            htmlFor="hex"
            className="w-10 h-10 rounded-full border border-gray-300 cursor-pointer shadow-md hover:scale-110 transition"
            style={{
              background:
                "radial-gradient(43.44% 43.44% at 50% 50%,#fff 0,hsla(0,0%,100%,.0001) 100%),conic-gradient(from 90deg at 50% 50%,#ff0606 -1.92deg,#ff06e8 46.47deg,#120bff 116.9deg,#0ad5ff 163.94deg,#11feff 178.78deg,#10f93b 222.31deg,#09ff08 248.2deg,#fffa06 302.85deg,#ff0606 358.08deg,#ff06e8 406.47deg)",
            }}
          >
            <HiMiniPaintBrush className="text-white text-2xl mx-auto mt-[8px]" />
          </label>

          <input
            id="hex"
            {...register("hex", {
              required: "Color hex is required",
              validate: (value) =>
                validator.isHexColor(value) || "Invalid hex color",
            })}
            type="color"
            className="absolute inset-0 opacity-0 cursor-pointer"
          />

          <div
            style={{ background: color }}
            className="size-10 rounded-full border border-gray-300 cursor-pointer shadow-md hover:scale-110 transition"
          />
        </div>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={!isValid || isSubmitting || !isDirty}
            className={`w-full py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition ${!isValid || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
          >
            {isSubmitting ? "جاري الإضافة..." : "إضافة لون"}
          </button>
        </div>
      </form>

      <div className="mt-10 space-y-4">
        <p className="text-center text-lg text-slate-500 font-medium">
          جميع الألوان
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
        ) : displayedColors.length === 0 ? (
          <p className="text-center text-sm text-slate-400">
            لا توجد الألوان بعد.
          </p>
        ) : (
          <div className="space-y-4">
            {displayedColors.map((color) => (
              <div
                key={color._id}
                className="flex items-center justify-between bg-slate-100 p-4 rounded-xl shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-8 h-8 rounded-full border border-gray-300 shadow-sm"
                    style={{ backgroundColor: color.hex }}
                    title={color.hex}
                  ></div>
                  <p className="font-semibold text-black">{color.title}</p>
                </div>
                <button
                  disabled= {deleting}
                  className="text-red-500 hover:text-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => handleColorDelete(color._id)}
                >
                  حذف
                </button>
              </div>
            ))}

          </div>
        )}
        {colors.length > 0 && (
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
