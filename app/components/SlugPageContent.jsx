"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { FaList } from "react-icons/fa6";
import { BsGrid3X3GapFill } from "react-icons/bs";
import ProductCard from "@/app/components/ProductCard";
import ProductCardRow from "@/app/components/ProductCardRow";
import FilterSidebar from "@/app/components/FilterSidebar";
import Pagination from "@/app/components/ui/Pagination"; // Import the pagination component

async function fetchProducts(queryString) {
  const res = await api.get(`/store?${queryString}`);
  return res.data;
}

export default function SlugPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { slug } = useParams();

  // Get values from URL params or use defaults
  const currentPage = parseInt(searchParams.get("page")) || 1;
  const itemsPerPageFromURL = searchParams.get("limit") || "24";
  const sortByFromURL = searchParams.get("sort") || "newest";

  const [itemsPerPage, setItemsPerPage] = useState(itemsPerPageFromURL);
  const [sortBy, setSortBy] = useState(sortByFromURL);
  const [layoutType, setLayoutType] = useState("grid");

  const queryString = searchParams.toString();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", queryString],
    queryFn: () => fetchProducts(queryString),
    keepPreviousData: true,
    staleTime: 1000 * 60,
  });

  const products = data?.data || [];
  const totalItems = data?.pagination?.totalProducts || 0;
  const totalPages = data?.pagination?.totalPages || 1;

  // Sync local state with URL parameters
  useEffect(() => {
    const limitFromURL = searchParams.get("limit") || "24";
    const sortFromURL = searchParams.get("sort") || "newest";

    setItemsPerPage(limitFromURL);
    setSortBy(sortFromURL);
  }, [searchParams]);

  useEffect(() => {
    if (!slug) return;

    const params = new URLSearchParams(searchParams);
    let filterObj = {};

    if (params.get("filters")) {
      try {
        filterObj = JSON.parse(params.get("filters"));
      } catch {}
    }

    // Always ensure type is in the URL
    let categoryType = params.get("type");
    if (!categoryType) {
      // Default to category if missing
      categoryType = "category";
      params.set("type", categoryType);
    }

    if (filterObj[categoryType] !== slug) {
      filterObj = { ...filterObj, [categoryType]: slug };
      params.set("filters", JSON.stringify(filterObj));
      params.set("page", "1");
      params.set("limit", itemsPerPage);
      params.set("sort", sortBy);
      router.replace(`?${params.toString()}`);
    }
  }, [slug, searchParams]);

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
    params.set("page", "1"); // Reset to first page when filtering
    params.set("limit", itemsPerPage);
    params.set("sort", sortBy);

    router.push(`?${params.toString()}`);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`?${params.toString()}`);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    const params = new URLSearchParams(searchParams);
    params.set("limit", newItemsPerPage);
    params.set("page", "1"); // Reset to first page when changing items per page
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
                const categoryType = searchParams.get("type") || "category";
                params.set("name", searchParams.get("name"));
                params.set("filters", JSON.stringify({ [categoryType]: slug }));
                params.set("page", "1");
                params.set("limit", itemsPerPage);
                params.set("sort", sortBy);
                params.set("type", categoryType); // keep type in URL
                router.push(`?${params.toString()}`);
              }}
              selectedFilters={(() => {
                let parsed = {};
                if (searchParams.get("filters")) {
                  try {
                    parsed = JSON.parse(searchParams.get("filters"));
                  } catch {}
                }
                return parsed;
              })()}
            />
          </div>

          {/* Main Content */}
          <div className="lg:w-4/5 text-sm w-full h-full mb-6">
            <div className="py-4 px-4 sm:px-6 border-[0.5px] border-border-gray">
              <span className="text-2xl sm:text-3xl font-bold block mb-4">
                {searchParams.get("name")}
              </span>

              <div className="flex flex-col md:flex-row md:justify-between gap-4 items-start md:items-center">
                <div className="flex items-center gap-4">
                  <span>عرض</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(e.target.value)}
                    className="border-[0.5px] border-border-gray px-2 py-1 text-sm"
                  >
                    <option value="12">12</option>
                    <option value="24">24</option>
                    <option value="48">48</option>
                  </select>
                  <span>منتج في كل صفحة</span>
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
