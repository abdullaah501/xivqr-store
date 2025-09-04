"use client";

import debounce from "@/lib/debounce";
import { useCallback, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import validator from "validator";
import {
  FaSearch,
  FaFilter,
  FaSort,
  FaTags,
  FaPalette,
  FaRulerCombined,
  FaDollarSign,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";

const sorts = [
  { title: "newest", label: "الأحدث", icon: "📅" },
  { title: "oldest", label: "الأقدم", icon: "📆" },
  { title: "highPrice", label: "الأعلى سعراً", icon: "💰" },
  { title: "lowPrice", label: "الأقل سعراً", icon: "💸" },
  { title: "mostViewed", label: "الأكثر مشاهدة", icon: "👁️" },
  { title: "lessViewed", label: "الأقل مشاهدة", icon: "👀" },
];

const SearchBarDash = ({
  onSearch,
  className,
  categories = [],
  subCategories = [],
  filters = {}, // filters from backend: { colors, sizes, tags, brands, ... }
}) => {
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false);
  const [activeFilters, setActiveFilters] = useState(0);

  const {
    register,
    formState: { errors, isDirty },
    handleSubmit,
    reset: resetFilters,
    watch,
  } = useForm();

  const watchedValues = watch();

  // Count active filters
  const countActiveFilters = useCallback(() => {
    const filterKeys = [
      "category",
      "subCategory",
      "brandId",
      "colorId",
      "sizeId",
      "tags",
      "minPrice",
      "maxPrice",
    ];
    const count = filterKeys.reduce((acc, key) => {
      const value = watchedValues[key];
      if (
        value &&
        value !== "" &&
        (Array.isArray(value) ? value.length > 0 : true)
      ) {
        return acc + 1;
      }
      return acc;
    }, 0);
    setActiveFilters(count);
  }, [watchedValues]);

  useEffect(() => {
    countActiveFilters();
  }, [watchedValues]);

  const handleSubmitChange = (data) => {
    const { search, sort, ...filters } = data;
    onSearch({ search, sort, filters });
    countActiveFilters();
  };

  const reset = () => {
    resetFilters();
    setActiveFilters(0);
    onSearch({ search: "", sort: "", filters: {} });
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden ${className}`}
    >
      <form
        onSubmit={handleSubmit(handleSubmitChange)}
        className="p-4 space-y-6 w-full"
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
          <div className="bg-blue-600 p-3 rounded-xl">
            <FaSearch className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">البحث والفلترة</h3>
            <p className="text-gray-500 text-sm">
              ابحث وفلتر المنتجات حسب احتياجاتك
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="ابحث عن المنتجات..."
            {...register("search")}
            className="w-full bg-gradient-to-r from-gray-50 to-blue-50 border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black placeholder-gray-500 px-4 py-4 pr-12 rounded-xl transition-all font-medium"
          />
        </div>

        {/* Sort Section */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-4">
            <FaSort className="text-purple-600 text-lg" />
            <label className="text-lg font-bold text-gray-800">
              ترتيب النتائج
            </label>
          </div>

          <select
            {...register("sort")}
            className="w-full bg-white border-2 border-purple-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 text-black px-4 py-3 rounded-lg transition-all appearance-none cursor-pointer"
          >
            <option value="">اختر طريقة الترتيب</option>
            {sorts.map((item, index) => (
              <option key={index} value={item.title}>
                {item.icon} {item.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filters Toggle */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
            className="flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all font-medium shadow-lg"
          >
            <FaFilter className="text-lg" />
            <span>فلاتر متقدمة</span>
            {activeFilters > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                {activeFilters}
              </span>
            )}
            {isFiltersExpanded ? <FaChevronUp /> : <FaChevronDown />}
          </button>

          {isDirty && (
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-3 rounded-xl hover:bg-red-600 transition-colors font-medium"
            >
              <FaTrash className="text-sm" />
              مسح الكل
            </button>
          )}
        </div>

        {/* Advanced Filters */}
        {isFiltersExpanded && (
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-6 space-y-6 border border-gray-200">
            {/* Categories Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                <div className="bg-indigo-500 p-2 rounded-lg">
                  <FaTags className="text-white" />
                </div>
                <h4 className="font-bold text-gray-800">التصنيفات</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Main Category */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    القسم الرئيسي
                  </label>
                  <select
                    {...register("category")}
                    className="w-full bg-white border-2 border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-black px-4 py-3 rounded-lg transition-all"
                  >
                    <option value="">جميع الأقسام</option>
                    {(categories || []).map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub Category */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    القسم الفرعي
                  </label>
                  <select
                    {...register("subCategory")}
                    className="w-full bg-white border-2 border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 text-black px-4 py-3 rounded-lg transition-all"
                  >
                    <option value="">جميع الأقسام الفرعية</option>
                    {(subCategories || []).map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Brand and Attributes Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                <div className="bg-orange-500 p-2 rounded-lg">
                  <FaPalette className="text-white" />
                </div>
                <h4 className="font-bold text-gray-800">
                  المواصفات والعلامات التجارية
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Brand */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    العلامة التجارية
                  </label>
                  <select
                    {...register("brandId")}
                    className="w-full bg-white border-2 border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 text-black px-4 py-3 rounded-lg transition-all"
                  >
                    <option value="">جميع الماركات</option>
                    {(filters.brands || []).map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    اللون
                  </label>
                  <select
                    {...register("colorId")}
                    className="w-full bg-white border-2 border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 text-black px-4 py-3 rounded-lg transition-all"
                  >
                    <option value="">جميع الألوان</option>
                    {(filters.colors || []).map((color) => (
                      <option key={color._id} value={color._id}>
                        🎨 {color.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    المقاس
                  </label>
                  <select
                    {...register("sizeId")}
                    className="w-full bg-white border-2 border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 text-black px-4 py-3 rounded-lg transition-all"
                  >
                    <option value="">جميع المقاسات</option>
                    {(filters.sizes || []).map((size) => (
                      <option key={size._id} value={size._id}>
                        📏 {size.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    الوسوم
                  </label>
                  <select
                    {...register("tags")}
                    multiple
                    className="w-full bg-white border-2 max-h-[200px] overflow-auto border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 text-black px-4 py-3 rounded-lg transition-all min-h-[130px]"
                  >
                    {(filters.tags || []).map((tag) => (
                      <option key={tag._id} value={tag._id}>
                        🏷️ {tag.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Price Range Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
                <div className="bg-green-500 p-2 rounded-lg">
                  <FaDollarSign className="text-white" />
                </div>
                <h4 className="font-bold text-gray-800">نطاق السعر</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Min Price */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    السعر الأدنى
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0"
                      {...register("minPrice")}
                      className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 pr-10 rounded-lg transition-all"
                    />
                    <FaDollarSign className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                {/* Max Price */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    السعر الأعلى
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="∞"
                      {...register("maxPrice")}
                      className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 pr-10 rounded-lg transition-all"
                    />
                    <FaDollarSign className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-green-700">
                  💡 <strong>نصيحة:</strong> اتركوا الحد الأعلى فارغاً للبحث
                  بدون حد أقصى للسعر
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={!isDirty && activeFilters === 0}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition-all transform ${
              !isDirty && activeFilters === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-105 shadow-lg"
            }`}
          >
            <FaSearch className="text-lg" />
            <span>بحث</span>
            {activeFilters > 0 && (
              <span className="bg-white/20 px-2 py-1 rounded-full text-sm">
                {activeFilters}
              </span>
            )}
          </button>

          {(isDirty || activeFilters > 0) && (
            <button
              type="button"
              onClick={reset}
              className="px-6 py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:to-pink-600 transition-all font-bold flex items-center gap-2 shadow-lg"
            >
              <FaTrash />
              <span>إعادة تعيين</span>
            </button>
          )}
        </div>

        {/* Quick Stats */}
        {activeFilters > 0 && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
            <div className="flex items-center justify-center gap-2 text-indigo-700">
              <FaFilter className="text-lg" />
              <span className="font-semibold">
                تم تطبيق {activeFilters} فلتر{activeFilters > 1 ? "ات" : ""} على
                البحث
              </span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default SearchBarDash;
