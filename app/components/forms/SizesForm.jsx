"use client";

import SectionBox from "../layout/SectionBox";
import validator from "validator";
import { useState } from "react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
// import useSizes from "@/app/hooks/useSizes";
import { removeSizes, saveSizes } from "@/app/actions/productsActions";
import useSizes from "@/app/hooks/useSizes";

export default function SizesForm() {
  const [state, setState] = useState({
    currentPage: 1,
    itemsPerPage: 5,
  });

  const { loading, sizes, refetchSizes } = useSizes();

  const { currentPage, itemsPerPage } = state;
  const data = sizes || [];

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, errors, isValid, isSubmitting },
  } = useForm();

  const selectedType = watch("type");

  async function onSubmit(data) {
    const sanitizedData = {
      title: validator.escape(data.title.trim()),
      desc: validator.escape(data.desc.trim()),
      unit: data.unit,
      type: data.type,
      dimensions: {
        chest: data.dimensions?.chest || undefined,
        waist: data.dimensions?.waist || undefined,
        height: data.dimensions?.height || undefined,
        length: data.dimensions?.length || undefined,
        weight: data.dimensions?.weight || undefined,
        volume: data.dimensions?.volume || undefined,
      },
    };

    toast.promise(saveSizes({ ...sanitizedData }), {
      loading: "Saving size...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error saving size");
        refetchSizes();
        reset();
        return "Size saved successfully!";
      },
      error: (err) => err.message || "Error saving size",
    });
  }

  const deleteSizes = async (id) => {
    toast.promise(removeSizes({ id }), {
      loading: "Deleting size...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "Error deleting size");
        refetchSizes();
        return "Size deleted!";
      },
      error: (err) => err.message || "Error deleting size",
    });
  };

  const handlePrevious = () => {
    if (currentPage > 1) updateState({ currentPage: currentPage - 1 });
  };

  const handleNext = () => {
    if (currentPage * itemsPerPage < data.length)
      updateState({ currentPage: currentPage + 1 });
  };

  const displayedSizes = data.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(data?.length / itemsPerPage);

  const dimensionFields = [
    {
      name: "chest",
      label: "عرض الصدر",
      show: selectedType === "clothing",
      icon: "👕",
    },
    {
      name: "waist",
      label: "محيط الخصر",
      show: selectedType === "clothing",
      icon: "📏",
    },
    {
      name: "height",
      label: "الطول",
      show: selectedType === "clothing",
      icon: "📐",
    },
    {
      name: "length",
      label: "الطول الكلي",
      show: selectedType !== "food",
      icon: "📏",
    },
    {
      name: "weight",
      label: "الوزن",
      show: selectedType === "food" || selectedType === "electronics",
      icon: "⚖️",
    },
    {
      name: "volume",
      label: "الحجم",
      show: selectedType === "food",
      icon: "🧊",
    },
  ];

  const getTypeIcon = (type) => {
    const icons = {
      general: "📦",
      clothing: "👕",
      electronics: "💻",
      food: "🍎",
    };
    return icons[type] || "📦";
  };

  const getUnitIcon = (unit) => {
    const icons = {
      cm: "📏",
      inches: "📐",
      feet: "🦶",
      meters: "📏",
      kg: "⚖️",
      g: "⚗️",
      l: "🧊",
    };
    return icons[unit] || "📏";
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <SectionBox className="bg-gradient-to-br from-white via-blue-50 p-8 mt-8 to-indigo-50 border border-blue-100/50 rounded-3xl shadow-xl shadow-blue-100/20 backdrop-blur-sm">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-t-3xl -m-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="text-3xl">📏</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">المقاسات والأحجام</h2>
              <p className="text-blue-100 mt-2">إدارة مقاسات وأحجام المنتجات</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Form Grid */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Title Field */}
              <div className="group">
                <label
                  htmlFor="title"
                  className="flex items-center gap-2 text-slate-700 font-semibold mb-3"
                >
                  <span className="text-lg">🏷️</span>
                  اسم الحجم أو المقاس
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="title"
                    placeholder="XXL"
                    className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 text-lg font-medium"
                    {...register("title", {
                      required: "Size title is required",
                      minLength: {
                        value: 1,
                        message: "Title must be at least 1 char",
                      },
                    })}
                  />
                  {errors.title && (
                    <div className="absolute -bottom-6 left-0 text-red-500 text-sm flex items-center gap-1">
                      <span>⚠️</span>
                      {errors.title.message}
                    </div>
                  )}
                </div>
              </div>

              {/* Description Field */}
              <div className="group">
                <label
                  htmlFor="desc"
                  className="flex items-center gap-2 text-slate-700 font-semibold mb-3"
                >
                  <span className="text-lg">📝</span>
                  وصف الحجم أو المقاس
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="desc"
                    placeholder="مثال: كبير، متوسط، إلخ"
                    className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200"
                    {...register("desc", {
                      required: "Description is required",
                      minLength: { value: 3, message: "At least 3 characters" },
                    })}
                  />
                  {errors.desc && (
                    <div className="absolute -bottom-6 left-0 text-red-500 text-sm flex items-center gap-1">
                      <span>⚠️</span>
                      {errors.desc.message}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Type Field */}
              <div className="group">
                <label
                  htmlFor="type"
                  className="flex items-center gap-2 text-slate-700 font-semibold mb-3"
                >
                  <span className="text-lg">🏷️</span>
                  نوع المنتج
                </label>
                <select
                  id="type"
                  className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 text-lg"
                  defaultValue="general"
                  {...register("type")}
                >
                  <option value="general">📦 عام</option>
                  <option value="clothing">👕 ملابس</option>
                  <option value="electronics">💻 إلكترونيات</option>
                  <option value="food">🍎 أطعمة</option>
                </select>
              </div>

              {/* Unit Field */}
              <div className="group">
                <label
                  htmlFor="unit"
                  className="flex items-center gap-2 text-slate-700 font-semibold mb-3"
                >
                  <span className="text-lg">📐</span>
                  الوحدة
                </label>
                <select
                  id="unit"
                  defaultValue="cm"
                  className="w-full px-4 py-4 bg-white border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-200 text-lg"
                  {...register("unit")}
                >
                  <option value="cm">📏 سم</option>
                  <option value="inches">📐 بوصة</option>
                  <option value="feet">🦶 قدم</option>
                  <option value="meters">📏 متر</option>
                  <option value="kg">⚖️ كيلو</option>
                  <option value="g">⚗️ جرام</option>
                  <option value="l">🧊 لتر</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dynamic Dimensions */}
          {dimensionFields.some((field) => field.show) && (
            <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl p-6 border border-slate-200">
              <h3 className="flex items-center gap-2 text-slate-700 font-bold text-lg mb-6">
                <span className="text-xl">📏</span>
                الأبعاد التفصيلية
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dimensionFields.map(
                  ({ name, label, show, icon }) =>
                    show && (
                      <div key={name} className="group">
                        <label
                          htmlFor={name}
                          className="flex items-center gap-2 text-slate-600 font-medium mb-2"
                        >
                          <span>{icon}</span>
                          {label}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          step="0.1"
                          min="0"
                          placeholder="اختياري"
                          id={name}
                          className="w-full px-3 py-3 bg-white border border-slate-300 rounded-lg focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
                          {...register(`dimensions.${name}`, {
                            setValueAs: (v) =>
                              v === "" || v === undefined
                                ? undefined
                                : parseFloat(v),
                            validate: (v) =>
                              v === undefined ||
                              v === null ||
                              v >= 0 ||
                              "رقم موجب فقط",
                          })}
                        />
                      </div>
                    )
                )}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-6 border-t border-slate-200">
            <button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="w-full py-4 px-8 rounded-xl font-bold text-lg text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-700 hover:via-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  جاري الإضافة...
                </>
              ) : (
                <>
                  <span className="text-xl">➕</span>
                  إضافة المقاس
                </>
              )}
            </button>
          </div>
        </form>

        {/* Display Sizes Section */}
        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-center gap-3 pb-6 border-b border-slate-200">
            <span className="text-2xl">📋</span>
            <h3 className="text-2xl font-bold text-slate-700">
              جميع المقاسات والأحجام
            </h3>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="bg-slate-200 rounded-xl h-20"></div>
              ))}
            </div>
          ) : displayedSizes.length === 0 ? (
            <div className="text-center py-12 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border-2 border-dashed border-slate-300">
              <span className="text-6xl mb-4 block">📭</span>
              <p className="text-xl text-slate-500 font-medium">
                لا توجد مقاسات بعد
              </p>
              <p className="text-slate-400 mt-2">ابدأ بإضافة مقاس جديد أعلاه</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {displayedSizes.map((size, index) => (
                <div
                  key={size._id}
                  className="group bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl p-3">
                        <span className="text-2xl">
                          {getTypeIcon(size.type)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-xl text-slate-800">
                            {size.title}
                          </h4>
                          <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg text-xs font-medium">
                            {size.type}
                          </span>
                        </div>
                        <p className="text-slate-600 flex items-center gap-2">
                          <span>📝</span>
                          {size.desc}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            {getUnitIcon(size.unit)}
                            {size.unit}
                          </span>
                          {size.dimensions &&
                            Object.values(size.dimensions).some(
                              (val) => val
                            ) && (
                              <span className="flex items-center gap-1">
                                📐 أبعاد متاحة
                              </span>
                            )}
                        </div>
                      </div>
                    </div>
                    <button
                      className="group-hover:scale-110 transition-all duration-200 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 p-3 rounded-xl font-medium flex items-center gap-2"
                      onClick={() => deleteSizes(size._id)}
                    >
                      <span className="text-lg">🗑️</span>
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {sizes.length > 0 && (
            <div className="flex items-center justify-between pt-6 border-t border-slate-200">
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className="flex items-center gap-2 py-3 px-6 bg-white border-2 border-slate-200 text-slate-700 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <span>⬅️</span>
                السابق
              </button>

              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-indigo-100 to-purple-100 px-6 py-3 rounded-xl">
                  <span className="font-bold text-slate-700">
                    الصفحة {currentPage} من {totalPages}
                  </span>
                </div>
                <div className="text-slate-500 text-sm">
                  ({data.length} مقاس إجمالي)
                </div>
              </div>

              <button
                onClick={handleNext}
                disabled={currentPage * itemsPerPage >= data.length}
                className="flex items-center gap-2 py-3 px-6 bg-white border-2 border-slate-200 text-slate-700 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                التالي
                <span>➡️</span>
              </button>
            </div>
          )}
        </div>
      </SectionBox>
    </div>
  );
}
