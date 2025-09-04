"use client";

import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";

// Skeleton for individual category card
const CategoryCardSkeleton = ({ delay = 0 }) => (
  <div
    className="min-w-[140px] snap-start flex-shrink-0 flex flex-col items-center bg-white rounded-xl p-3 animate-pulse"
    style={{ animationDelay: `${delay}ms` }}
  >
    {/* Image skeleton */}
    <div className="relative flex justify-center items-center p-3 w-36 h-36 mb-1 bg-gray-200 rounded-full">
      <svg
        className="w-12 h-12 text-gray-400"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
      </svg>
    </div>
    {/* Text skeleton */}
    <div className="h-4 bg-gray-200 rounded w-20"></div>
  </div>
);

// Full skeleton for categories slider
const CategoriesSliderSkeleton = () => (
  <section className="py-6 px-4 max-w-7xl mx-auto">
    <div className="flex gap-4 overflow-x-auto overflow-y-clip scrollbar-hide snap-x snap-mandatory">
      {[...Array(8)].map((_, index) => (
        <CategoryCardSkeleton key={index} delay={index * 100} />
      ))}
    </div>
  </section>
);

export default function CategoriesSlider() {
  const { data, isLoading } = useQuery({
    queryKey: ["splitCategories"],
    queryFn: async () => {
      const response = await api.get("/categories?dataType=split");
      return response.data.data;
    },
    refetchOnWindowFocus: false,
    onError: (err) => console.error("Query error:", err)
  });

  // Show skeleton while loading
  if (isLoading || !data?.mainCategories) {
    return <CategoriesSliderSkeleton />;
  }

  // Show empty state if no categories
  if (data.mainCategories.length === 0) {
    return (
      <section className="py-6 px-4 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📂</div>
          <p className="text-gray-600">لا توجد فئات متاحة حالياً</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 px-4 max-w-7xl mx-auto">
      <div className="flex gap-4 overflow-x-auto overflow-y-clip scrollbar-hide snap-x snap-mandatory">
        {data.mainCategories.map((category) => (
          <Link
            href={`/categories/${category?._id}?name=${encodeURIComponent(
              category?.name
            )}&type=category`}
            key={category?._id}
            title={category?.name}
            className="min-w-[140px] snap-start flex-shrink-0 flex flex-col items-center bg-white rounded-xl p-3 cursor-pointer transition hover:scale-105 duration-500"
          >
            <div className="relative flex justify-center items-center p-3 w-36 h-36 mb-1 bg-[#eee] rounded-full">
              {category?.thumbnail?.cloudId && (
                <Image
                  src={`/api/upload/proxyImage?key=${encodeURIComponent(
                    category?.thumbnail?.cloudId
                  )}`}
                  alt={category.name}
                  width={140}
                  height={140}
                  className="object-contain max-h-full max-w-full"
                />
              )}
            </div>
            <p className="text-sm text-center font-bold">{category.name}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
