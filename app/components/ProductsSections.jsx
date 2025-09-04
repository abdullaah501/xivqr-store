"use client";

import { useQuery } from "@tanstack/react-query";
import ProductCard from "./ProductCard";
import ProductsHeader from "./ProductsHeader";
import api from "@/lib/axios";

// Skeleton component for product cards
const ProductCardSkeleton = () => (
  <div className="w-72 p-4 bg-white">
    <div className="animate-pulse space-y-4">
      {/* Image skeleton */}
      <div className="bg-gray-200 rounded-lg aspect-square w-full flex items-center justify-center">
        <svg
          className="w-12 h-12 text-gray-400"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
        </svg>
      </div>

      {/* Title skeleton */}
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>

      {/* Price skeleton */}
      <div className="space-y-2">
        <div className="h-5 bg-gray-200 rounded w-1/3"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
      </div>

      {/* Rating/features skeleton */}
      <div className="flex space-x-2">
        <div className="h-4 bg-gray-200 rounded w-16"></div>
        <div className="h-4 bg-gray-200 rounded w-12"></div>
      </div>

      {/* Button skeleton */}
      <div className="h-10 bg-gray-200 rounded w-full"></div>
    </div>
  </div>
);

// Loading skeleton for the entire section
const ProductsSectionSkeleton = () => (
  <section className="md:mx-auto rounded-t-2xl overflow-clip border-[0.5px] border-border-gray max-w-[1500px] my-10">
    <ProductsHeader title="" />

    <div className="overflow-x-auto scrollbar-hide">
      <div className="flex min-w-max divide-x divide-border-gray items-stretch">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="w-72">
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default function ProductsSections({ categories }) {
  const { data = {}, isLoading } = useQuery({
    queryKey: ["products", categories?.id],
    queryFn: async () => {
      const response = await api.get(
        `/storeLite?filter=${encodeURIComponent(
          JSON.stringify({
            [categories?.isMain ? "categoryId" : "subCategory"]: categories?.id,
          })
        )}`
      );
      return response.data;
    },
    refetchOnWindowFocus: false,
    enabled: !!categories?.id,
    onError: (err) => console.error("Query error:", err),
  });

  // Show skeleton while loading
  if (isLoading) {
    return <ProductsSectionSkeleton />;
  }

  // Show empty state if no data
  if (!data?.data || data.data.length === 0) {
    return (
      <section className="md:mx-auto rounded-t-2xl overflow-clip border-[0.5px] border-border-gray max-w-[1500px] my-10">
        <ProductsHeader title={`الجديد في | ${categories?.name}`} />
        <div className="p-8 text-center text-gray-500">
          <div className="text-4xl mb-4">📦</div>
          <p className="text-lg">لا توجد منتجات متاحة حالياً</p>
        </div>
      </section>
    );
  }

  return (
    <section className="md:mx-auto rounded-t-2xl overflow-clip border-[0.5px] border-border-gray max-w-[1500px] my-10">
      <ProductsHeader
        title={`الجديد في | ${categories?.name}`}
        link={`/categories/${categories?.id}?name=${categories?.name}&type=${
          categories?.isMain ? "category" : "subCategory"
        }`}
      />

      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex min-w-max divide-x divide-border-gray items-stretch">
          {data.data.map((product) => (
            <div key={product._id} className="w-72">
              <ProductCard product={product} className="h-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
