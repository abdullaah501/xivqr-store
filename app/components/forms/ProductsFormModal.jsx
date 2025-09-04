"use client";
import { FaCloudArrowUp, FaLink, FaPlus, FaMinus, FaPercent } from "react-icons/fa6";
import Image from "next/image";
import { useForm, useFieldArray } from "react-hook-form";
import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import SectionBox from "../layout/SectionBox";
import { HiMiniPaintBrush } from "react-icons/hi2";
import TabNavigation from "../products/NavProducts";
import ProductOutSec from "../products/ProductOutSec";
import validator from "validator";
import { upload } from "@/lib/upload";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";

const ProductsFormModal = ({ actionFun, categories, sizes, brands, colors, isLoading, tags }) => {
  const [activeTab, setActiveTab] = useState("tab1"); // State to track active tab
  const [dataOut, setDataOut] = useState(false);
  const refDeletedMedia = useRef([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    control,
    formState: { isDirty, errors, isSubmitting, isValid },
  } = useForm({
    defaultValues: {
      variants: [],
      features: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const { fields: featureFields, append: appendFeature, remove: removeFeature } = useFieldArray({
    control,
    name: "features",
  });

  const images = watch("images", []);
  const mainCat = watch("categoryId");

  function handleUpload(ev) {
    upload(ev, async ({ url, fileName: cloudId }) => {
      setValue("images", [
        ...images,
        {
          key: Date.now().toString(),
          cloudId,
          url,
        },
      ], { shouldDirty: true });
    });
  }

  function removeImage(img) {
    setValue(
      "images",
      images.filter((item) => item.key !== img?.key),
      { shouldDirty: true }
    );

    if (img?.cloudId) {
      refDeletedMedia.current.push(img.cloudId);
    }
  }

  const handleFormSubmit = async (data) => {
    if (!isDirty && !dataOut) {
      toast.error("لا توجد تغييرات للحفظ");
      return;
    }

   if (refDeletedMedia.current.length) {
      await deleteMultipleFromStorage(refDeletedMedia.current);
      refDeletedMedia.current = [];
    }

    const subCatId = data.subCategoryId === "" ? null : data.subCategoryId;

    const dataToSend = dataOut
      ? {
        ...data,
        subCategoryId: subCatId,
        embed: true,
      }
      : {
        ...data,
        subCategoryId: subCatId,
      };

    if (actionFun) {
      toast.promise(
        actionFun(dataToSend), // Assuming actionFun is an async function
        {
          loading: "جاري الإرسال...", // Message during the async operation
          success: "تم إضافة المنتج بنجاح!", // Message on success
          error: (err) => err.message || "حدث خطأ أثناء إضافة المنتج", // Message on failure
        }
      );
    }
    if (dataOut) {
      reset({
        title: "",
        desc: "",
        price: 0,
        category: "",
        images: [],
      });

      setDataOut(false);
      return;
    }
    // reset();
  };

  const currentSubCat = useMemo(() => {
    return categories?.subCategories?.filter(
      (item) => item.parent?.toString() === mainCat
    ) || null;
  }, [categories, mainCat]);
  return (
    <SectionBox className="bg-white shadow-xl rounded-2xl p-8 text-black mt-10">
      {isLoading ? (
        <div className="w-full py-2 px-3 min-h-[300px] rounded-2xl animate-pulse">
          <div className="w-full flex items-center mb-4 gap-8 justify-center rounded">
            <div className="h-8 bg-gray-300 rounded-full w-1/2"></div>
            <div className="h-8 bg-gray-300 rounded-full w-1/2"></div>
          </div>

          <div className="w-full min-h-full grid grid-cols-2 gap-4 p-4 bg-gray-200 rounded mb-2">
            <div className="h-8 bg-gray-300 rounded w-full"></div>
            <div className="h-8 bg-gray-300 rounded w-full"></div>
            <div className="h-8 bg-gray-300 rounded w-full"></div>
            <div className="h-8 bg-gray-300 rounded w-full"></div>

            <div className="h-10 mt-12 bg-gray-300 col-span-2 rounded w-full"></div>
          </div>
        </div>
      ) : (
        <>
          <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
          {activeTab === "tab1" ? (
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">

              {/* العنوان الرئيسي */}
              <div className="text-center border-b border-gray-200 pb-6">
                <h3 className="text-4xl font-bold text-gray-800 mb-2">إضافة منتج جديد</h3>
                <p className="text-gray-600">املأ البيانات التالية لإضافة منتج جديد إلى متجرك</p>
              </div>

              {/* قسم المعلومات الأساسية */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-blue-200 pb-3">
                  <div className="bg-blue-600 p-2 rounded-lg">
                    <HiMiniPaintBrush className="text-white text-xl" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">المعلومات الأساسية</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* عنوان المنتج */}
                  <div className="space-y-2">
                    <label htmlFor="title" className="block font-semibold text-gray-700">
                      عنوان المنتج <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="title"
                      {...register("title", { required: "يجب إدخال عنوان المنتج" })}
                      className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black placeholder-gray-400 px-4 py-3 rounded-lg transition-all"
                      placeholder="أدخل عنوان المنتج"
                    />
                    {errors.title && (
                      <span className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {errors.title.message}
                      </span>
                    )}
                  </div>

                  {/* السعر */}
                  <div className="space-y-2">
                    <label htmlFor="price" className="block font-semibold text-gray-700">
                      السعر <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="price"
                      type="number"
                      step="0.01"
                      min={0}
                      {...register("price", { required: "يجب إدخال السعر" })}
                      className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black placeholder-gray-400 px-4 py-3 rounded-lg transition-all"
                      placeholder="0.00"
                    />
                    {errors.price && (
                      <span className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {errors.price.message}
                      </span>
                    )}
                  </div>

                  {/* العملة */}
                  <div className="space-y-2">
                    <label htmlFor="currency" className="block font-semibold text-gray-700">
                      العملة <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="currency"
                      {...register("currency", { required: "يجب اختيار العملة" })}
                      className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black px-4 py-3 rounded-lg transition-all"
                    >
                      <option value="EGP">جنيه مصري (EGP)</option>
                      <option value="SAR">ريال سعودي (SAR)</option>
                      <option value="USD">دولار أمريكي (USD)</option>
                      <option value="EUR">يورو (EUR)</option>
                    </select>
                    {errors.currency && (
                      <span className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {errors.currency.message}
                      </span>
                    )}
                  </div>

                  {/* الخصم */}
                  <div className="space-y-2">
                    <label htmlFor="discount" className="block font-semibold text-gray-700">
                      نسبة الخصم (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        max={100}
                        id="discount"
                        {...register("discount")}
                        placeholder="مثلاً: 10 للخصم 10%"
                        className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black placeholder-gray-400 px-4 py-3 pr-10 rounded-lg transition-all"
                      />
                      <FaPercent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* الوصف */}
                {dataOut && (
                  <div className="space-y-2">
                    <label htmlFor="desc" className="block font-semibold text-gray-700">
                      وصف المنتج <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="desc"
                      {...register("desc", {
                        required: "الوصف مطلوب",
                        minLength: {
                          value: 5,
                          message: "الوصف يجب أن يكون 5 أحرف على الأقل",
                        },
                        maxLength: {
                          value: 15000,
                          message: "الوصف يجب ألا يتجاوز 15000 حرف",
                        },
                        validate: {
                          safeInput: (value) =>
                            !/[<>]/.test(value) || "الوصف يحتوي على أحرف غير صالحة",
                        },
                      })}
                      rows={4}
                      className="w-full bg-white border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 text-black placeholder-gray-400 px-4 py-3 rounded-lg transition-all resize-none"
                      placeholder="اكتب وصف مفصل للمنتج..."
                    />
                    {errors.desc && (
                      <span className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {errors.desc.message}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* قسم التصنيفات */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-green-200 pb-3">
                  <div className="bg-green-600 p-2 rounded-lg">
                    <FaLink className="text-white text-xl" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">التصنيفات والعلامة التجارية</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* القسم الرئيسي */}
                  <div className="space-y-2">
                    <label htmlFor="categoryId" className="block font-semibold text-gray-700">
                      القسم الرئيسي <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="categoryId"
                      {...register("categoryId", { required: "يجب اختيار القسم الرئيسي" })}
                      className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 rounded-lg transition-all"
                    >
                      <option value="">اختر القسم الرئيسي</option>
                      {categories?.mainCategories?.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId && (
                      <span className="text-red-500 text-sm flex items-center gap-1">
                        <span>⚠️</span> {errors.categoryId.message}
                      </span>
                    )}
                  </div>

                  {/* القسم الفرعي */}
                  <div className="space-y-2">
                    <label htmlFor="subCategoryId" className="block font-semibold text-gray-700">
                      القسم الفرعي
                    </label>
                    <select
                      id="subCategoryId"
                      {...register("subCategoryId")}
                      className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 rounded-lg transition-all"
                    >
                      <option value="">اختر القسم الفرعي</option>
                      {currentSubCat?.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* العلامة التجارية */}
                  {brands?.length > 0 && (
                    <div className="space-y-2">
                      <label htmlFor="brand" className="block font-semibold text-gray-700">
                        العلامة التجارية <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="brand"
                        {...register("brand", { required: "يجب اختيار العلامة التجارية" })}
                        className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 rounded-lg transition-all"
                      >
                        <option value="">اختر العلامة التجارية</option>
                        {brands.map((brand) => (
                          <option key={brand._id} value={brand._id} title={brand?.desc || brand?.title}>
                            {brand.title}
                          </option>
                        ))}
                      </select>
                      {errors.brand && (
                        <span className="text-red-500 text-sm flex items-center gap-1">
                          <span>⚠️</span> {errors.brand.message}
                        </span>
                      )}
                    </div>
                  )}

                  {/* الوسوم */}
                  {tags?.length > 0 && (
                    <div className="space-y-2 md:col-span-2 lg:col-span-3">
                      <label htmlFor="tags" className="block font-semibold text-gray-700">
                        الوسوم (Tags)
                      </label>
                      <select
                        id="tags"
                        {...register("tags")}
                        multiple
                        className="w-full bg-white border-2 border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-100 text-black px-4 py-3 rounded-lg transition-all min-h-[120px]"
                      >
                        {tags.map((tag) => (
                          <option key={tag._id} value={tag._id} title={tag?.desc || tag?.title}>
                            {tag.title}
                          </option>
                        ))}
                      </select>
                      <p className="text-sm text-gray-500">اضغط Ctrl أو Cmd لتحديد عدة وسوم</p>
                    </div>
                  )}
                </div>
              </div>

              {/* قسم الصور */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-purple-200 pb-3">
                  <div className="bg-purple-600 p-2 rounded-lg">
                    <FaCloudArrowUp className="text-white text-xl" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">صور المنتج</h4>
                </div>

                <div>
                  <label
                    htmlFor="product-img-input"
                    className="border-3 border-dashed border-purple-300 rounded-xl p-8 flex flex-col items-center justify-center gap-4 text-purple-600 cursor-pointer hover:bg-purple-50 hover:border-purple-400 transition-all group"
                  >
                    <FaCloudArrowUp className="text-4xl group-hover:scale-110 transition-transform" />
                    <div className="text-center">
                      <span className="text-lg font-semibold">اضغط لإضافة صور</span>
                      <p className="text-sm text-purple-500 mt-1">PNG, JPG, GIF حتى 10MB</p>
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
                            onClick={() => removeImage({ key: img.key, cloudId: img?.cloudId })}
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

              {/* قسم المميزات */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-yellow-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-600 p-2 rounded-lg">
                      <FaPlus className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800">مميزات المنتج</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => appendFeature({ key: "", value: "" })}
                    className="flex items-center gap-2 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
                  >
                    <FaPlus className="w-4 h-4" />
                    إضافة ميزة
                  </button>
                </div>

                <div className="space-y-4">
                  {featureFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-4 bg-white p-4 rounded-lg border border-yellow-200">
                      <input
                        {...register(`features.${index}.key`)}
                        placeholder="المميزة (مثال: المادة)"
                        className="flex-1 border-2 border-gray-200 focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100 px-4 py-3 rounded-lg transition-all"
                      />
                      <input
                        {...register(`features.${index}.value`)}
                        placeholder="القيمة (مثال: قطن 100%)"
                        className="flex-1 border-2 border-gray-200 focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100 px-4 py-3 rounded-lg transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <FaMinus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* قسم المتغيرات */}
              <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-teal-200 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-teal-600 p-2 rounded-lg">
                      <HiMiniPaintBrush className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800">متغيرات المنتج</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      append({ name: "", price: "", color: null, size: null, model: "", quantity: 0 })
                    }
                    className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors font-medium"
                  >
                    <FaPlus className="w-4 h-4" />
                    إضافة متغير
                  </button>
                </div>

                <div className="space-y-6">
                  {fields.map((item, index) => (
                    <div key={item.id} className="bg-white border border-teal-200 rounded-xl p-6 relative">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors z-10"
                      >
                        <FaMinus className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pr-12">
                        {/* اسم المتغير */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">اسم المتغير</label>
                          <input
                            type="text"
                            {...register(`variants.${index}.name`, { required: "اسم المتغير مطلوب" })}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                            placeholder="مثلاً: XL أحمر"
                          />
                        </div>

                        {/* السعر */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">السعر</label>
                          <input
                            type="number"
                            step="0.01"
                            {...register(`variants.${index}.price`, { required: "السعر مطلوب" })}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                            placeholder="0.00"
                          />
                        </div>

                        {/* اللون */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">اللون</label>
                          <select
                            {...register(`variants.${index}.color`)}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                          >
                            <option value="">اختر لون</option>
                            {colors?.map((color) => (
                              <option key={color._id} value={color._id}>
                                {color.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* المقاس */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">المقاس</label>
                          <select
                            {...register(`variants.${index}.size`)}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                          >
                            <option value="">اختر مقاس</option>
                            {sizes?.map((size) => (
                              <option key={size._id} value={size._id}>
                                {size.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* الموديل */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">الموديل</label>
                          <input
                            type="text"
                            {...register(`variants.${index}.model`)}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                            placeholder="موديل المنتج"
                          />
                        </div>

                        {/* الكمية */}
                        <div className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">الكمية المتاحة</label>
                          <input
                            type="number"
                            min="0"
                            {...register(`variants.${index}.quantity`)}
                            className="w-full border-2 border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 px-4 py-3 rounded-lg transition-all"
                            placeholder="0"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* زر الإرسال */}
              <div className="bg-white rounded-xl p-6 border-t-4 border-indigo-500">
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid || (!isDirty && !dataOut)}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform ${isSubmitting || !isValid || (!isDirty && !dataOut)
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 hover:scale-105"
                    }`}
                >
                  {isSubmitting ? "جارٍ الحفظ..." : "حفظ المنتج"}
                </button>
              </div>
            </form>
          ) : (
            <ProductOutSec
              setActiveTab={setActiveTab}
              setValue={reset}
              setDataOut={setDataOut}

            />
          )}
        </>
      )}
    </SectionBox>
  );
};

export default ProductsFormModal;
