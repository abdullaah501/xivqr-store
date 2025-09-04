"use client";
import SectionBox from "../layout/SectionBox";
import validator from "validator";
import { useState } from "react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { deleteTags, saveTags } from "@/app/actions/productsActions";
import sanitizedInput from "@/app/utils/sanitizedInput";
import useTags from "@/app/hooks/useTags";

export default function TagsForm() {
  const [state, setState] = useState({
    currentPage: 1,
    itemsPerPage: 5,
    deleting: false,
  });

  const { loading, tags, refetchTags } = useTags();

  const { currentPage, itemsPerPage, deleting } = state;
  const data = tags || [];

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const {
    register,
    handleSubmit,
    reset,
    formState: { isDirty, errors, isValid, isSubmitting },
  } = useForm();

  async function onSubmit(data) {
    const sanitizedData = {
      title: validator.escape(data.title.trim()),
      desc: validator.escape(data.desc.trim()),
    };

    toast.promise(saveTags({ ...sanitizedData }), {
      loading: "Saving tag...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error saving tag");
        refetchTags();
        reset();
        return "Tag saved successfully!";
      },
      error: (err) => err.message || "Error saving tag",
    });
  }

  const handleTagDelete = async (id) => {
    updateState({ deleting: true });
    toast.promise(deleteTags(id), {
      loading: "Deleting tag...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error deleting tag");
        refetchTags();
        updateState({ deleting: false });
        refetchTags();
        return "Tag deleted!";
      },
      error: (err) => err.message || "Error deleting tag",
    });
  };

  const handlePrevious = () => {
    if (currentPage > 1) updateState({ currentPage: currentPage - 1 });
  };

  const handleNext = () => {
    if (currentPage * itemsPerPage < data.length)
      updateState({ currentPage: currentPage + 1 });
  };

  const displayedTags = data?.slice(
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
              <span className="text-3xl">🛒</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">اضافة وسم</h2>
              <p className="text-blue-100 mt-2">إدارة مقاسات وأحجام المنتجات</p>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-slate-500 text-sm" htmlFor="title">
            اسم tag:
          </label>
          <input
            id="title"
            type="text"
            placeholder="xl summer new..."
            className="w-full px-4 py-2 rounded-md border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300 focus:outline-none bg-main_bg"
            {...register("title", {
              required: "Tag title is required",
              minLength: { value: 1, message: "Must be at least 1 character" },
              validate: (value) => sanitizedInput(value),
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-slate-500 text-sm" htmlFor="title">
            شرح tag:
          </label>
          <input
            id="title"
            type="text"
            placeholder="the new summer collection..."
            className="w-full px-4 py-2 rounded-md border border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-300 focus:outline-none bg-main_bg"
            {...register("desc", {
              required: "Tag description is required",
              minLength: { value: 1, message: "Must be at least 1 character" },
              validate: (value) => sanitizedInput(value),
            })}
          />
          {errors.title && (
            <p className="text-red-500 text-sm">{errors?.desc?.message}</p>
          )}
        </div>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="w-full py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "جاري الإضافة..." : "إضافة tag"}
          </button>
        </div>
      </form>

      <div className="mt-10 space-y-4">
        <p className="text-center text-lg text-slate-500 font-medium">
          جميع Tags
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
        ) : displayedTags.length === 0 ? (
          <p className="text-center text-sm text-slate-400">
            لا توجد Tags بعد.
          </p>
        ) : (
          <div className="space-y-4">
            {displayedTags.map((tag) => (
              <div
                key={tag._id}
                className="flex items-center justify-between bg-slate-100 p-4 rounded-xl shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-black">{tag.title}</p>
                  <p className="font-semibold text-black">{tag.desc}</p>
                </div>
                <button
                  disabled={deleting}
                  className="text-red-500 hover:text-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => handleTagDelete(tag._id)}
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        )}
        {tags.length > 0 && (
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
