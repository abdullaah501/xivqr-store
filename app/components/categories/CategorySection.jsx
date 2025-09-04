"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useRef, useState } from "react";
import api from "@/lib/axios";
import Image from "next/image";
import { upload } from "@/lib/upload";
import {
  FaEdit,
  FaTrash,
  FaTimes,
  FaPlus,
  FaFolder,
  FaFolderOpen,
} from "react-icons/fa";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";

export default function CategorySection() {
  const queryClient = useQueryClient();
  const [editId, setEditId] = useState(null);
  const refForm = useRef(null);
  const refDeletedMedia = useRef([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      parent: "",
      thumbnail: { url: "", cloudId: "" },
    },
  });

  const thumbnail = watch("thumbnail");

  const { data = {}, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories")).data,
    refetchOnWindowFocus: false,
  });

  const categories = data?.data || [];

  console.log("categoriesssss", categories);

  const mutation = useMutation({
    mutationFn: async (data) => {
      return editId
        ? api.put(`/categories/${editId}`, data)
        : api.post(`/categories`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      resetForm();
      toast.success(editId ? "Category updated" : "Category added");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.error || "Error saving category");
    },
  });

  const { mutate: deleteCategory, isPending: isDeleting } = useMutation({
    mutationFn: async (id) => api.delete(`/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category deleted");
    },
    onError: () => toast.error("Error deleting category"),
  });

  const onSubmit = async (data) => {
    mutation.mutate(data);
    if (refDeletedMedia.current.length) {
      await deleteMultipleFromStorage(refDeletedMedia.current);
      refDeletedMedia.current = [];
    }
  };

  const resetForm = () => {
    reset();
    setEditId(null);
  };

  const startEdit = (cat) => {
    refForm.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setEditId(cat._id);
    setValue("name", cat.name);
    setValue("parent", cat.parent || "");
    setValue("thumbnail", cat.thumbnail || { url: "", cloudId: "" });
  };

  function handleUpload(ev) {
    upload(ev, async ({ url, fileName: cloudId }) => {
      if (url) {
        setValue("thumbnail", { url, cloudId });
        toast.success("Thumbnail uploaded!");
      }
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg">
              <FaFolder className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                إدارة الفئات
              </h1>
              <p className="text-gray-600 text-sm">
                قم بإضافة وتعديل فئات المنتجات
              </p>
            </div>
          </div>
        </div>

        {/* === Form Section === */}
        <form
          ref={refForm}
          onSubmit={handleSubmit(onSubmit)}
          className="mb-10 bg-white/80 backdrop-blur-sm border border-white/20 p-8 rounded-2xl shadow-xl space-y-6 relative overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100/50 to-transparent rounded-bl-full"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-100/50 to-transparent rounded-tr-full"></div>

          {/* Edit Mode Header */}
          {editId && (
            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200/50 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FaEdit className="text-blue-600" />
                </div>
                <div>
                  <span className="text-blue-900 font-semibold">
                    تعديل الفئة
                  </span>
                  <p className="text-blue-600 text-xs">
                    يتم تحديث بيانات الفئة المحددة
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded-lg transition-all duration-200"
                title="إلغاء التعديل"
              >
                <FaTimes />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                اسم الفئة
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="أدخل اسم الفئة..."
                  {...register("name", {
                    required: "اسم الفئة مطلوب",
                    validate: (value) =>
                      /^[\p{L}\p{N}\s]+$/u.test(value) || "حروف غير صالحة",
                  })}
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm placeholder:text-gray-400"
                />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
              </div>
              {errors.name && (
                <p className="text-red-500 text-sm flex items-center gap-1">
                  <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                الفئة الأساسية
              </label>
              <div className="relative">
                <select
                  {...register("parent")}
                  value={watch("parent") || ""}
                  className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white/50 backdrop-blur-sm appearance-none cursor-pointer"
                >
                  <option value="">بدون فئة أساسية (فئة رئيسية)</option>
                  {categories
                    .filter((cat) => cat._id !== editId && !cat.parent)
                    .map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-400"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              صورة الفئة
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="w-full file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gradient-to-r file:from-blue-50 file:to-purple-50 file:text-blue-700 hover:file:from-blue-100 hover:file:to-purple-100 border border-gray-200 rounded-xl bg-white/50 backdrop-blur-sm cursor-pointer transition-all duration-200"
              />
            </div>
            {thumbnail?.cloudId && (
              <div className="relative inline-block group">
                <div className="relative overflow-hidden rounded-xl shadow-lg">
                  <Image
                    src={`/api/upload/proxyImage?key=${encodeURIComponent(
                      thumbnail.cloudId
                    )}`}
                    alt="معاينة"
                    width={120}
                    height={120}
                    className="rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 rounded-xl"></div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setValue("thumbnail", { url: "", cloudId: "" });
                    if (thumbnail?.cloudId) {
                      refDeletedMedia.current.push(thumbnail.cloudId);
                    }
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-red-600 shadow-lg transition-all duration-200 hover:scale-110"
                  title="حذف الصورة"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-8 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {mutation.isPending ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <FaPlus className="text-sm" />
              )}
              {mutation.isPending
                ? "جاري الحفظ..."
                : editId
                ? "تحديث الفئة"
                : "إضافة فئة"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 bg-gray-500 text-white font-semibold py-3 px-8 rounded-xl hover:bg-gray-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <FaTimes className="text-sm" />
                إلغاء
              </button>
            )}
          </div>
        </form>

        {/* === Display Grid === */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="relative inline-block">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animation-delay-150"></div>
            </div>
            <p className="text-gray-600 mt-4 font-medium">
              جاري تحميل الفئات...
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <div
                key={cat._id}
                className={`bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg p-6 relative flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group ${
                  editId === cat._id
                    ? "ring-2 ring-blue-400 bg-blue-50/50 shadow-blue-200/50"
                    : ""
                }`}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-blue-100/30 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {cat.thumbnail?.cloudId && (
                  <div className="relative mb-4 overflow-hidden rounded-xl">
                    <Image
                      src={`/api/upload/proxyImage?key=${encodeURIComponent(
                        cat.thumbnail.cloudId
                      )}`}
                      alt={cat.name}
                      width={300}
                      height={300}
                      className="w-full aspect-square object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-3 font-mono bg-gray-50 px-2 py-1 rounded-md">
                    {cat.slug}
                  </p>
                  <div className="mb-4">
                    {cat.parent !== null ? (
                      <span className="inline-flex items-center gap-1 bg-gradient-to-r from-orange-100 to-orange-50 text-orange-700 px-3 py-1 rounded-full text-xs font-medium border border-orange-200">
                        <FaFolderOpen className="text-xs" />
                        فئة فرعية
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-gradient-to-r from-blue-100 to-purple-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium border border-blue-200">
                        <FaFolder className="text-xs" />
                        فئة رئيسية
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => startEdit(cat)}
                    className={`p-3 rounded-xl transition-all duration-200 ${
                      editId === cat._id
                        ? "text-blue-700 bg-blue-100 shadow-md"
                        : "text-blue-600 hover:text-blue-800 hover:bg-blue-50 hover:shadow-md"
                    }`}
                    title="تعديل"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => deleteCategory(cat._id)}
                    disabled={isDeleting}
                    className="p-3 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-md"
                    title="حذف"
                  >
                    {isDeleting ? (
                      <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin"></div>
                    ) : (
                      <FaTrash />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {categories.length === 0 && !isLoading && (
          <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <FaFolder className="text-2xl text-gray-400" />
            </div>
            <p className="text-xl font-semibold text-gray-700 mb-2">
              لا توجد فئات
            </p>
            <p className="text-gray-500">قم بإضافة أول فئة من النموذج أعلاه</p>
          </div>
        )}
      </div>
    </div>
  );
}
