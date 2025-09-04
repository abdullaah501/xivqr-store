"use client";

import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState, useMemo } from "react";
import FilterSidebar from "./FilterSidebar";
import { FaList } from "react-icons/fa6";
import { BsGrid3X3GapFill } from "react-icons/bs";
import ProductCard from "./ProductCard";
import ProductCardRow from "./ProductCardRow";
import { useSearchParams, useRouter } from "next/navigation";
import Pagination from "./ui/Pagination";

async function fetchBrandProducts(filters) {
  const queryString = new URLSearchParams({
    filters: JSON.stringify(filters),
  }).toString();

  const res = await api.get(`/store?${queryString}`);
  return res.data;
}

export default function BrandProducts({ brandId }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [itemsPerPage, setItemsPerPage] = useState("24");
  const [sortBy, setSortBy] = useState("newest");
  const [layoutType, setLayoutType] = useState("grid");

  // Parse filters from URL
  const filters = useMemo(() => {
    let filterObj = {};
    if (searchParams.get("filters")) {
      try {
        filterObj = JSON.parse(searchParams.get("filters"));
      } catch {}
    }
    return filterObj;
  }, [searchParams]);

  // Ensure brandId is always in filters
  useEffect(() => {
    if (!brandId) return;

    const params = new URLSearchParams(searchParams);
    let filterObj = { ...filters };

    if (filterObj.brandId !== brandId) {
      filterObj.brandId = brandId;
      params.set("filters", JSON.stringify(filterObj));
      params.set("page", "1");
      params.set("limit", itemsPerPage);
      params.set("sort", sortBy);
      router.replace(`?${params.toString()}`);
    }
  }, [brandId]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["brandProducts", filters],
    queryFn: () => fetchBrandProducts(filters),
    keepPreviousData: true,
    staleTime: 1000 * 60,
  });

  const products = data?.data || [];

  const handleFilterSelect = (filterKey, value) => {
    const params = new URLSearchParams(searchParams);

    let filterObj = {};
    if (params.get("filters")) {
      try {
        filterObj = JSON.parse(params.get("filters"));
      } catch {}
    }

    if (filterKey === "tags") {
      const currentTags = Array.isArray(filterObj[filterKey])
        ? filterObj[filterKey]
        : [];
      filterObj[filterKey] = currentTags.includes(value)
        ? currentTags.filter((id) => id !== value)
        : [...currentTags, value];
    } else {
      filterObj[filterKey] = value;
    }

    params.set("filters", JSON.stringify(filterObj));
    params.set("page", "1");
    params.set("limit", itemsPerPage);
    params.set("sort", sortBy);

    router.push(`?${params.toString()}`);
  };

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  if (isError)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  const totalPages = data?.totalPages || 1;
  const currentPage = parseInt(searchParams.get("page")) || 1;
  const totalItems = data?.pagination?.totalProducts || 0;

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-[1500px] mx-auto px-2 sm:px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-4 mt-4 text-primary-gray">
          {/* Sidebar */}
          <div className="lg:w-1/5 w-full">
            <FilterSidebar
              filtersData={data?.filters || {}}
              onFilterSelect={handleFilterSelect}
              onResetFilters={() => {
                const params = new URLSearchParams();
                params.set("filters", JSON.stringify({ brandId }));
                params.set("page", "1");
                params.set("limit", itemsPerPage);
                params.set("sort", sortBy);
                router.push(`?${params.toString()}`);
              }}
              selectedFilters={filters}
            />
          </div>

          {/* Main Content */}
          <div className="lg:w-4/5 text-sm w-full h-full mb-6">
            <div className="py-4 px-4 sm:px-6 border-[0.5px] border-border-gray">
              <span className="text-2xl sm:text-3xl font-bold block mb-4">
                {searchParams.get("name")}
              </span>

              <div className="flex flex-col md:flex-row md:justify-between gap-4 items-start md:items-center">
                <div>
                  عرض 1 - {itemsPerPage} من {products.length} منتجات
                </div>

                <div className="flex gap-2 items-center">
                  عرض
                  <button
                    onClick={() => setLayoutType("list")}
                    className={
                      layoutType === "list" ? "" : "text-primary-gray/50"
                    }
                  >
                    <FaList className="text-xl cursor-pointer" />
                  </button>
                  <button
                    onClick={() => setLayoutType("grid")}
                    className={
                      layoutType === "grid" ? "" : "text-primary-gray/50"
                    }
                  >
                    <BsGrid3X3GapFill className="text-xl cursor-pointer" />
                  </button>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="p-6 text-center border-[0.5px] border-border-gray border-t-0">
                جاري التحميل...
              </div>
            ) : isError ? (
              <div className="p-6 text-center border-[0.5px] border-border-gray border-t-0">
                حدث خطأ أثناء جلب المنتجات
              </div>
            ) : products.length === 0 ? (
              <div className="p-6 text-center border-[0.5px] border-border-gray border-t-0">
                لا توجد منتجات
              </div>
            ) : (
              <>
                {layoutType === "grid" ? (
                  <div className="grid divide-y-[0.5px] divide-border-gray border-[0.5px] border-border-gray divide-x grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col divide-y border-r border-border-gray border-b">
                    {products.map((product) => (
                      <ProductCardRow key={product._id} product={product} />
                    ))}
                  </div>
                )}

                {/* Pagination Component */}
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  itemsPerPage={parseInt(itemsPerPage)}
                  totalItems={totalItems}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
