"use client";

import { useEffect, useMemo, useRef } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import Input from "../ui/Input";
import MemoizedModal from "../ui/modal/Modal";
import { upload } from "@/lib/upload";
import { FaCloudArrowUp, FaPlus, FaMinus, FaImage } from "react-icons/fa6";
import Image from "next/image";
import toast from "react-hot-toast";
import { deleteMultipleFromStorage } from "@/lib/deleteFromStorage";

export default function ProductEditModal({
  isOpen,
  setIsOpen,
  product,
  categories,
  brands,
  editAct,
  sizes,
  colors,
  tags,
}) {
  const refDeletedMedia = useRef([]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid, isSubmitting },
  } = useForm({
    defaultValues: {
      desc: "",
      price: "",
      features: [],
      categoryId: "",
      images: product?.images || [],
      subCategoryId: null,
      brand: null,
      tags: [],
      variants: [],
    },
  });
  const removedVariants = useRef([]);
  const images = watch("images", []);
  const mainCat = watch("categoryId");

  useEffect(() => {
    if (product && isOpen) {
      reset({
        title: product.title || "",
        desc: product.desc || "",
        price: product.price || "",
        discount: product.discount || 0,
        features: product?.features || [],
        categoryId: product?.categoryId?._id || "",
        images: product?.images || [],
        subCategoryId: product?.subCategoryId?._id || null,
        brand: product.brand?._id || null,
        tags: product?.tags?.map((t) => t._id) || [],
        variants:
          product.variants?.map((v) => ({
            ...v,
            color: v.color?._id || null,
            size: v.size?._id || null,
          })) || [],
      });
    }
  }, [product?._id, isOpen, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const {
    fields: featureFields,
    append: appendFeature,
    remove: removeFeature,
  } = useFieldArray({
    control,
    name: "features",
  });

  const onSubmit = async (data) => {
    if (!isDirty) return;

    if (refDeletedMedia.current.length) {
      await deleteMultipleFromStorage(refDeletedMedia.current);
      refDeletedMedia.current = [];
    }

    const updatedVariants = data.variants.map((variant) => ({
      ...variant,
      color: variant.color || null,
      size: variant.size || null,
    }));

    data.variants = updatedVariants;

    toast.promise(
      editAct(
        { ...data, removedVariants: removedVariants.current },
        product._id
      ),
      {
        loading: "جارٍ الحفظ...",
        success: "تم التعديل بنجاح ✅",
        error: "حدث خطأ أثناء التعديل ❌",
      }
    );

    setIsOpen(false);
  };
  const currentSubCat = useMemo(() => {
    return (
      categories?.subCategories?.filter(
        (item) => item.parent?.toString() === mainCat
      ) || null
    );
  }, [categories, mainCat]);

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

  const handleClose = () => {
    setIsOpen({ editIsOpen: false });
    removedVariants.current = [];
    reset();
  };

  return (
    <MemoizedModal isOpen={isOpen} onClose={handleClose} title="تعديل المنتج">
      <div className="max-h-[80vh] overflow-y-auto max-w-[90%] mx-1 md:mx-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
          {/* قسم المعلومات الأساسية */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              المعلومات الأساسية
            </h3>

            {/* اسم المنتج */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="اسم المنتج"
                {...register("title", { required: "اسم المنتج مطلوب" })}
                error={errors.title?.message}
                className="w-full"
              />

              {/* السعر */}
              <Input
                type="number"
                label="السعر"
                step="0.01"
                min="0"
                placeholder="أدخل السعر"
                {...register("price", { required: "السعر مطلوب" })}
                error={errors.price?.message}
                className="w-full"
              />
            </div>

            {/* الوصف */}
            {product?.desc && (
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  الوصف
                </label>
                <textarea
                  {...register("desc", { required: "الوصف مطلوب" })}
                  placeholder="أدخل الوصف"
                  rows={3}
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all resize-none"
                />
                {errors.desc && (
                  <span className="text-red-500 text-sm mt-1 block">
                    {errors.desc.message}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* قسم التصنيفات والعلامة التجارية */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              التصنيفات والعلامة التجارية
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* الفئة الرئيسية */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  التصنيف الرئيسي
                </label>
                <select
                  {...register("categoryId", {
                    required: "يجب اختيار التصنيف الرئيسي",
                  })}
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all"
                >
                  <option value="">اختر التصنيف</option>
                  {categories?.mainCategories?.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <span className="text-red-500 text-sm mt-1 block">
                    {errors.categoryId.message}
                  </span>
                )}
              </div>

              {/* الفئة الفرعية */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  التصنيف الفرعي
                </label>
                <select
                  {...register("subCategoryId")}
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all"
                >
                  <option value={null}>اختر التصنيف فرعي</option>
                  {currentSubCat?.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* الماركة */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  العلامة التجارية
                </label>
                <select
                  {...register("brand")}
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all"
                >
                  <option value="">اختر الماركة</option>
                  {brands?.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* الخصم */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  الخصم
                </label>
                <input
                  type="number"
                  {...register("discount")}
                  placeholder="أدخل الخصم"
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all"
                />
              </div>
            </div>

            {/* الوسوم */}
            {product?.tags?.length > 0 && (
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  الوسوم
                </label>
                <select
                  {...register("tags")}
                  multiple
                  className="w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black px-4 py-3 rounded-lg transition-all min-h-[100px]"
                >
                  {tags?.map((tag) => (
                    <option
                      key={tag._id}
                      value={tag._id}
                      title={tag?.desc || tag?.title}
                    >
                      {tag.title}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  اضغط Ctrl أو Cmd لتحديد عدة وسوم
                </p>
              </div>
            )}
          </div>

          {/* قسم الميزات */}
          {product?.features && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <h3 className="text-lg font-semibold text-gray-800">
                  المميزات
                </h3>
                <button
                  type="button"
                  onClick={() => appendFeature({ key: "", value: "" })}
                  className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <FaPlus className="w-3 h-3" />
                  إضافة ميزة
                </button>
              </div>

              <div className="space-y-3">
                {featureFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-center gap-3 bg-white p-3 rounded-lg border"
                  >
                    <input
                      {...register(`features.${index}.key`)}
                      placeholder="المميزة (مثال: اللون)"
                      className="flex-1 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                    />
                    <input
                      {...register(`features.${index}.value`)}
                      placeholder="القيمة (مثال: أزرق)"
                      className="flex-1 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeature(index)}
                      className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <FaMinus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* قسم الصور */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              صور المنتج
            </h3>

            <div>
              <label
                htmlFor="product-img-input-edit"
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center gap-3 text-gray-600 cursor-pointer hover:bg-gray-100 hover:border-blue-400 transition-all"
              >
                <FaCloudArrowUp className="text-3xl text-gray-400" />
                <span className="font-medium">اضغط لإضافة صورة</span>
                <span className="text-sm text-gray-500">
                  PNG, JPG, GIF حتى 10MB
                </span>
              </label>
              <input
                id="product-img-input-edit"
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </div>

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

          {/* قسم المتغيرات */}

          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <h3 className="text-lg font-semibold text-gray-800">
                متغيرات المنتج
              </h3>
              <button
                type="button"
                onClick={() =>
                  append({
                    size: null,
                    color: null,
                    quantity: 0,
                    name: "",
                    price: "",
                  })
                }
                className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                <FaPlus className="w-3 h-3" />
                إضافة متغير
              </button>
            </div>

            <div className="space-y-4">
              {fields.map((item, index) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 relative"
                >
                  <button
                    type="button"
                    onClick={() => {
                      removedVariants.current.push(item._id);
                      remove(index);
                    }}
                    className="absolute top-3 right-3 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors"
                  >
                    <FaMinus className="w-3 h-3" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pr-10">
                    {/* اسم المتغير */}
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        اسم المتغير
                      </label>
                      <input
                        type="text"
                        {...register(`variants.${index}.name`, {
                          required: "اسم المتغير مطلوب",
                        })}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                        placeholder="مثلاً: XL أحمر"
                      />
                    </div>

                    {/* السعر */}
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        السعر
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        {...register(`variants.${index}.price`, {
                          required: "السعر مطلوب",
                        })}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                        placeholder="0.00"
                      />
                    </div>

                    {/* اللون */}
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        اللون
                      </label>
                      <select
                        {...register(`variants.${index}.color`)}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                      >
                        <option value="">اختر لون</option>
                        {colors?.map((color) => (
                          <option key={color._id} value={color._id}>
                            {color.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* الحجم */}
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        المقاس
                      </label>
                      <select
                        {...register(`variants.${index}.size`)}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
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
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        الموديل
                      </label>
                      <input
                        type="text"
                        {...register(`variants.${index}.model`)}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                        placeholder="موديل المنتج"
                      />
                    </div>

                    {/* الكمية */}
                    <div>
                      <label className="block mb-1 text-sm font-medium text-gray-700">
                        الكمية المتاحة
                      </label>
                      <input
                        type="number"
                        min="0"
                        {...register(`variants.${index}.quantity`)}
                        className="w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2 rounded-lg"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* أزرار التحكم */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 bg-white sticky bottom-0">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={!isDirty || !isValid || isSubmitting}
              className="px-6 py-3 rounded-lg font-medium transition-all bg-blue-600 
              text-white hover:bg-blue-700 focus:ring-4 focus:ring-blue-200
               disabled:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              حفظ التغييرات
            </button>
          </div>
        </form>
      </div>
    </MemoizedModal>
  );
}
