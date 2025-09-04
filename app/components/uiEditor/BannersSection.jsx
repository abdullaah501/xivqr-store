"use client";
import SectionBox from "../layout/SectionBox";
import toast from "react-hot-toast";
import { useFieldArray, useForm } from "react-hook-form";
import useTags from "@/app/hooks/useTags";
import { upload } from "@/lib/upload";
import { FaCloudArrowUp, FaTrash } from "react-icons/fa6";
import { FaImages, FaTh, FaSquare } from "react-icons/fa";
import Image from "next/image";
import { saveUiBanners, saveUiGallery } from "@/app/actions/productsActions";
import { useRef, useState } from "react";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";

export default function BannersSection({ bannersData }) {
  const [activeTab, setActiveTab] = useState("full");
  const refDeletedMedia = useRef([]);

  const {
    handleSubmit,
    watch,
    reset,
    setValue,
    control,
    formState: { isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      full: bannersData?.full || [],
      grid: bannersData?.grid || [],
      block: bannersData?.block || [],
    },
  });

  const {
    fields: fullFields,
    append: fullAppend,
    remove: fullRemove,
  } = useFieldArray({
    control,
    name: "full",
  });

  const {
    fields: gridFields,
    append: gridAppend,
    remove: gridRemove,
  } = useFieldArray({
    control,
    name: "grid",
  });

  const {
    fields: blockFields,
    append: blockAppend,
    remove: blockRemove,
  } = useFieldArray({
    control,
    name: "block",
  });
  async function onSubmit(data) {
    const allImages = {
      full: data.full,
      grid: data.grid,
      block: data.block,
    };
    if (refDeletedMedia.current.length) {
      await deleteMultipleFromStorage(refDeletedMedia.current);
      refDeletedMedia.current = [];
    }

    toast.promise(saveUiBanners(allImages), {
      loading: "حفظ المعرض...",
      success: (res) => {
        if (!res.success) throw new Error(res.message || "خطأ في حفظ المعرض");
        return "تم حفظ المعرض بنجاح!";
      },
      error: (err) => err.message || "خطأ في حفظ المعرض",
    });
  }

  function handleUpload(ev, type) {
    const files = Array.from(ev.target.files);

    if (files.length === 0) return;

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    for (let file of files) {
      if (file.size > maxSize) {
        toast.error("حجم الملف يجب أن يكون أقل من 10 ميجابايت");
        return;
      }
    }

    files.forEach((file) => {
      upload(
        { target: { files: [file] } },
        async ({ url, fileName: cloudId }) => {
          const newImage = {
            url,
            cloudId,
            key: `${type}-${Date.now()}-${Math.random()
              .toString(36)
              .substring(7)}`,
          };

          if (type === "full") {
            fullAppend(newImage);
          } else if (type === "grid") {
            if (gridFields.length >= 4) {
              toast.error("يمكن إضافة 4 صور فقط للشبكة");
              return;
            }
            gridAppend(newImage);
          } else if (type === "block") {
            blockAppend(newImage);
          }

          toast.success("تم رفع الصورة بنجاح");
        }
      );
    });

    // Clear input
    ev.target.value = "";
  }

  function removeImage(img, type) {
    const targetKey = img?.key ?? img?.cloudId;

    if (!targetKey) {
      toast.error("لا يمكن حذف هذه الصورة");
      return;
    }

    let fields, removeFunction;

    if (type === "full") {
      fields = fullFields;
      removeFunction = fullRemove;
    } else if (type === "grid") {
      fields = gridFields;
      removeFunction = gridRemove;
    } else if (type === "block") {
      fields = blockFields;
      removeFunction = blockRemove;
    }

    const index = fields.findIndex((item) => item.key === targetKey);

    if (index !== -1) {
      removeFunction(index);
      if (img?.cloudId) {
        refDeletedMedia.current.push(img.cloudId);
      }
      toast.success("تم حذف الصورة");
    } else {
      toast.error("لم يتم العثور على الصورة");
    }
  }

  const tabs = [
    { id: "full", label: "البنرات الكاملة", icon: FaImages, color: "blue" },
    { id: "grid", label: "البنرات الشبكة", icon: FaTh, color: "green" },
    { id: "block", label: "البنرات الجزئية", icon: FaSquare, color: "purple" },
  ];

  const getCurrentFields = () => {
    switch (activeTab) {
      case "full":
        return fullFields;
      case "grid":
        return gridFields;
      case "block":
        return blockFields;
      default:
        return [];
    }
  };

  const getTabColor = (tabId) => {
    const tab = tabs.find((t) => t.id === tabId);
    return tab ? tab.color : "blue";
  };

  return (
    <SectionBox className="bg-gradient-to-br from-white via-blue-50 p-8 mt-8 to-indigo-50 border border-blue-100/50 rounded-3xl shadow-xl shadow-blue-100/20 backdrop-blur-sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white p-8 rounded-t-3xl -m-8 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
              <span className="text-3xl">📸</span>
            </div>
            <div>
              <h2 className="text-3xl font-bold">إدارة معرض الصور</h2>
              <p className="text-blue-100 mt-2">
                إضافة وإدارة صور المعرض للصفحة الرئيسية
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold transition-all ${
                  isActive
                    ? `bg-${tab.color}-600 text-white shadow-lg`
                    : "text-gray-600 hover:bg-white hover:shadow-sm"
                }`}
              >
                <IconComponent className="text-lg" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="bg-white/20 px-2 py-1 rounded-full text-xs">
                  {getCurrentFields().length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Upload Section */}
        <div
          className={`bg-gradient-to-r from-${getTabColor(
            activeTab
          )}-50 to-${getTabColor(activeTab)}-100 rounded-xl p-6 space-y-6`}
        >
          <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
            <div className={`bg-${getTabColor(activeTab)}-600 p-2 rounded-lg`}>
              <FaCloudArrowUp className="text-white text-xl" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-800">
                {tabs.find((t) => t.id === activeTab)?.label}
              </h4>
              {activeTab === "grid" && (
                <p className="text-sm text-gray-600">الحد الأقصى: 4 صور</p>
              )}
            </div>
          </div>

          {/* Upload Area */}
          <div>
            <label
              htmlFor={`${activeTab}-banner`}
              className={`border-3 border-dashed border-${getTabColor(
                activeTab
              )}-300 rounded-xl p-8 flex flex-col items-center justify-center gap-4 text-${getTabColor(
                activeTab
              )}-600 cursor-pointer hover:bg-${getTabColor(
                activeTab
              )}-50 hover:border-${getTabColor(
                activeTab
              )}-400 transition-all group`}
            >
              <FaCloudArrowUp className="text-4xl group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <span className="text-lg font-semibold">اضغط لإضافة صور</span>
                <p className="text-sm opacity-70 mt-1">
                  PNG, JPG, GIF حتى 10MB
                </p>
                {activeTab === "grid" && gridFields.length >= 4 && (
                  <p className="text-red-500 text-sm mt-2">
                    تم الوصول للحد الأقصى
                  </p>
                )}
              </div>
            </label>
            <input
              id={`${activeTab}-banner`}
              type="file"
              accept="image/*"
              multiple={activeTab !== "grid"}
              onChange={(ev) => handleUpload(ev, activeTab)}
              disabled={activeTab === "grid" && gridFields.length >= 4}
              className="hidden"
            />
          </div>
        </div>

        {/* Images Display */}
        <div className="space-y-6">
          {/* Full Banners */}
          {activeTab === "full" && fullFields.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-blue-600 border-b-2 border-blue-200 pb-2">
                البنرات الكاملة ({fullFields.length})
              </h3>
              <div className="space-y-4">
                {fullFields.map((img, i) => (
                  <div key={img.key || i} className="relative group">
                    <div className="relative w-full h-64 md:h-80 rounded-xl overflow-hidden bg-gray-100">
                      <Image
                        src={`/api/upload/proxyImage?key=${encodeURIComponent(
                          img.cloudId
                        )}`}
                        alt={`صورة ${i + 1}`}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />
                      <button
                        type="button"
                        onClick={() =>
                          removeImage(
                            { key: img.key, cloudId: img.cloudId },
                            "full"
                          )
                        }
                        className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-3 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Grid Banners */}
          {activeTab === "grid" && gridFields.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-green-600 border-b-2 border-green-200 pb-2">
                البنرات الشبكة ({gridFields.length}/4)
              </h3>
              <div className="grid grid-cols-6 grid-rows-4 gap-4 min-h-[400px]">
                {gridFields.map((img, i) => {
                  const gridClasses = {
                    0: "col-span-4 row-span-2",
                    1: "col-start-1 col-end-3 row-start-3 row-end-5",
                    2: "col-start-3 col-end-5 row-start-3 row-end-5",
                    3: "col-start-5 col-end-7 row-start-1 row-end-5",
                  };

                  return (
                    <div
                      key={img.key || i}
                      className={`${gridClasses[i]} relative group rounded-xl overflow-hidden bg-gray-100`}
                    >
                      <Image
                        src={`/api/upload/proxyImage?key=${encodeURIComponent(
                          img.cloudId
                        )}`}
                        alt={`شبكة ${i + 1}`}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />
                      <button
                        type="button"
                        onClick={() =>
                          removeImage(
                            { key: img.key, cloudId: img.cloudId },
                            "grid"
                          )
                        }
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Block Banners */}
          {activeTab === "block" && blockFields.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-purple-600 border-b-2 border-purple-200 pb-2">
                البنرات الجزئية ({blockFields.length})
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {blockFields.map((img, i) => (
                  <div key={img.key || i} className="relative group">
                    <div className="relative w-full h-40 rounded-xl overflow-hidden bg-gray-100">
                      <Image
                        src={`/api/upload/proxyImage?key=${encodeURIComponent(
                          img.cloudId
                        )}`}
                        alt={`جزئي ${i + 1}`}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />
                      <button
                        type="button"
                        onClick={() =>
                          removeImage(
                            { key: img.key, cloudId: img.cloudId },
                            "block"
                          )
                        }
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {getCurrentFields().length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📷</div>
              <p className="text-lg">لم يتم إضافة أي صور بعد</p>
              <p className="text-sm">استخدم زر الرفع أعلاه لإضافة الصور</p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                جاري الحفظ...
              </div>
            ) : (
              "حفظ جميع الصور"
            )}
          </button>
        </div>

        {/* Summary */}
        {(fullFields.length > 0 ||
          gridFields.length > 0 ||
          blockFields.length > 0) && (
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>إجمالي الصور:</span>
              <span className="font-semibold">
                {fullFields.length + gridFields.length + blockFields.length}{" "}
                صورة
              </span>
            </div>
          </div>
        )}
      </form>
    </SectionBox>
  );
}
