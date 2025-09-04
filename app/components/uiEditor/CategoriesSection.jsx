"use client";
import SectionBox from "../layout/SectionBox";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { useMemo } from "react";
import useTags from "@/app/hooks/useTags";
import { upload } from "@/lib/upload";
import { FaCloudArrowUp } from "react-icons/fa6";
import Image from "next/image";
import { saveUiCatSection, saveUiGallery } from "@/app/actions/productsActions";
import useCategories from "@/app/hooks/useCategories";

const catsSelected = [
  { id: 1, name: "Category 1", label: "القسم الاول", value: "cat1" },
  { id: 2, name: "Category 2", label: "القسم الثاني", value: "cat2" },
  { id: 3, name: "Category 3", label: "القسم الثالث", value: "cat3" },
  { id: 4, name: "Category 4", label: "القسم الرابع", value: "cat4" },
];

export default function CategoriesSection({ categoriesFromDb }) {
  const { loading: loadingCategories, categories: categoriesData = [] } =
    useCategories();

  const defaultCategories = useMemo(() => {
    if (!categoriesFromDb) return {};

    const defaults = {};
    Object.entries(categoriesFromDb).forEach(([key, value]) => {
      if (value?.id) {
        defaults[key] = value.id;
      }
    });
    return defaults;
  }, [categoriesFromDb]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      categories: defaultCategories,
    },
  });

  async function onSubmit({ categories }) {
    let dataToSend = {};
    let newOne = new Map(
      categoriesData.map((cat) => [
        cat._id,
        { isMain: cat?.parent ? false : true, name: cat?.name },
      ])
    );

    for (const [key, value] of Object.entries(categories)) {
      const isIn = newOne.get(value);

      if (isIn) {
        dataToSend[key] = { ...isIn, id: value };
      }
    }

    newOne.clear();

    toast.promise(saveUiCatSection(dataToSend), {
      loading: "Saving ...",
      success: (res) => {
        if (!res.success)
          throw new Error(res.message || "Error saving sections categories");
        return "Sections categories saved successfully!";
      },
      error: (err) => err.message || "Error saving sections categories",
    });
  }

  if (loadingCategories)
    return (
      <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900"></div>
      </div>
    );

  return (
    <SectionBox className="bg-gradient-to-br from-white via-blue-50 p-8 mt-8 to-indigo-50 border border-blue-100/50 rounded-3xl shadow-xl shadow-blue-100/20 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-t-3xl -m-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="text-3xl">🎰</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">اضافة تصنيف للقسم</h2>
              <p className="text-blue-100 mt-2">
                إدارة الأقسام في الصفحة الرئيسية
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-purple-200 pb-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <FaCloudArrowUp className="text-white text-xl" />
            </div>
            <h4 className="text-xl font-bold text-gray-800">
              عدل تصنيف الأقسام
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catsSelected.map((cat) => (
              <div key={cat.id}>
                <label className="block mb-2 font-medium text-gray-700">
                  {cat.label}
                </label>
                <select
                  {...register(`categories.${cat.value}`)}
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all"
                >
                  <option value="">اختر التصنيف</option>
                  {categoriesData.length ? (
                    categoriesData?.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))
                  ) : (
                    <option value="">لا يوجد تصنيفات</option>
                  )}
                </select>
                {errors[`categories.${cat.value}`] && (
                  <span className="text-red-500 text-sm mt-1 block">
                    {errors[`categories.${cat.value}`].message}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="w-full py-3 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "جاري التحديث..." : "حفظ التغييرات"}
          </button>
        </div>
      </form>
    </SectionBox>
  );
}
