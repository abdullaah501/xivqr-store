"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  addProduct,
  deleteProduct,
  editProduct,
  unapprovedProduct,
} from "@/app/actions/productsActions";
import ProductsFormModal from "../forms/ProductsFormModal";
// import CategoriesForm from "../forms/CategoriesForm";
import ProductEditModal from "./ProductEditModal";
import SizesForm from "../forms/SizesForm";
import { MdShoppingCart } from "react-icons/md";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import BrandsForm from "../forms/BrandsForm";
import { useProductStore } from "@/app/store/productStore";
import SectionBox from "../layout/SectionBox";
import { useSession } from "next-auth/react";
import ColorsForm from "../forms/ColorsForm";
import TagsForm from "../forms/TagsForm";
import validator from "validator";
import SearchBarDash from "./SearchBarDash";
import ProductCard from "../ProductCard";
import useCategories from "@/app/hooks/useCategories";

async function fetchProductsAPI({ queryKey }) {
  const [_key, { page, search, filters, sort }] = queryKey;
  const res = await fetch(
    `/api/admin/store?page=${page}&limit=8&search=${search}&sort=${sort}&filters=${filters}`,
    { method: "GET" }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to load products.");
  }
  return data;
}

export default function ProductsWrapper({ show, page: pageDef }) {
  const user = useSession();

  const router = useRouter();

  const sizes = useProductStore((state) => state.sizes);
  const tags = useProductStore((state) => state.tags);
  const brands = useProductStore((state) => state.brands);
  const colors = useProductStore((state) => state.colors);
  const cartCounter = useProductStore((state) => state.cartCounter);
  const setCartCounter = useProductStore((state) => state.setCartCounter);

  const { loading: loadingCategories, categories } = useCategories("split");

  const queryClient = useQueryClient();
  const [state, setState] = useState({
    currentPage: +pageDef || 1,
    currentProduct: {},
    isOpen: false,
    editIsOpen: false,
    stopSetNumber: false,
    cartOpen: false,
    searchParams: {
      search: "",
      filters: "",
      sort: "newest",
    },
  });

  const {
    currentPage,
    currentProduct,
    isOpen,
    editIsOpen,
    stopSetNumber,
    cartOpen,
    searchParams,
  } = state;

  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [
      "products",
      {
        page: currentPage,
        search: searchParams.search,
        filters: searchParams.filters,
        sort: searchParams.sort,
      },
    ],
    queryFn: fetchProductsAPI,
    enabled: !!currentPage,
    keepPreviousData: true,
  });

  const products = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const submitAct = async (product, isEmbed) => {
    if (!product.images || product.images.length <= 0) {
      toast.error("Images is required");
      return;
    }
    try {
      if (isEmbed) {
        const res = await addProduct({ ...product });
        if (!res || !res?.success) {
          throw new Error(res?.message || "Failed to add product.");
        }
        queryClient.invalidateQueries(["products"]);
        return true;
      }
      const res = await addProduct({ ...product });
      if (!res || !res?.success) {
        throw new Error(res?.message || "Failed to add product.");
      }
      queryClient.invalidateQueries(["products"]);
      return true;
    } catch (error) {
      toast.error(error?.message || "Failed to add product.");
      return false;
    }
  };

  const editAct = async (product, id) => {
    if (!product.images || product.images.length <= 0) {
      toast.error("Images is required");
      return;
    }

    try {
      const res = await editProduct({ product: { ...product }, id });
      if (!res || !res?.success) {
        toast.error("Failed to edit product.");
        return;
      }
      // toast.success("Product updated successfully!");
      queryClient.invalidateQueries(["products"]);
    } catch (error) {
      toast.error("Failed to update product.");
    }
  };

  const prefetchProducts = (page) => {
    if (page > 0 && page <= totalPages) {
      queryClient.prefetchQuery({
        queryKey: [
          "products",
          {
            page,
            search: searchParams.search,
            filters: searchParams.filters,
            sort: searchParams.sort,
          },
        ],
        queryFn: fetchProductsAPI,
      });
    }
  };

  const setDefaultCart = () => {
    const cart = JSON.parse(localStorage.getItem("cartItems")) || [];
    if (cart.length > 0) {
      setCartCounter(cart.length);
    }
  };

  useEffect(() => {
    setDefaultCart();
  }, []);

  useEffect(() => {
    if (currentPage < totalPages) {
      prefetchProducts(currentPage + 1);
    }
  }, [currentPage, totalPages, searchParams]);

  // useEffect(() => {
  //   if (!user?.plan?.features?.includes("store") && show) {
  //     router.push(`/${page?.uri}`);
  //   }
  // }, [user, page?.uri, router]);

  const handlePrevious = () => {
    if (currentPage > 1) updateState({ currentPage: currentPage - 1 });
  };

  const handleNext = () => {
    if (currentPage < totalPages) updateState({ currentPage: currentPage + 1 });
  };

  const handleDelete = async (id) => {
    toast.promise(deleteProduct(id), {
      loading: "Deleting product...",
      success: async () => {
        queryClient.invalidateQueries(["products"]);
        return "Product deleted!";
      },
      error: (err) => err.message ?? "Failed to delete a product.",
    });
  };

  const handleSearch = async (data) => {
    const { search, filters, sort } = data;
    const sanitizedSearch = validator.escape(search || "");
    const filtersStr = filters ? JSON.stringify(filters) : "{}";

    updateState({
      searchParams: { search: sanitizedSearch, filters: filtersStr, sort },
      currentPage: 1,
    });
  };

  const handleReport = async (id, state) => {
    try {
      await unapprovedProduct(id, state);
      toast.success("Product reported and will be reviewed!");
      queryClient.invalidateQueries(["products"]);
    } catch (error) {
      toast.error("Failed to report a product.");
    }
  };

  if (isError) {
    toast.error(error.message);
  }

  return (
    <div>
      {!show && (
        <>
          <BrandsForm />
          <SizesForm />
          <ColorsForm />
          <TagsForm />
          {/* <CategoriesForm /> */}
          <ProductsFormModal
            isLoading={loadingCategories}
            actionFun={submitAct}
            categories={categories}
            sizes={sizes}
            brands={brands}
            colors={colors}
            tags={tags}
          />
        </>
      )}

      <SectionBox
        className={`relative mt-10 ${
          !show && "bg-white shadow p-6"
        } text-black`}
      >
        <div
          className={`flex flex-col items-center gap-4 mt-3 ${
            !show && "bg-white"
          } text-slate-900 w-full`}
        >
          {!show && (
            <h3 className="text-2xl font-bold text-[#6e6d7a] w-full">
              جميع المنتجات
            </h3>
          )}

          {show && (
            <div
              className="w-full flex justify-end cursor-pointer p-2"
              onClick={() => updateState({ cartOpen: !cartOpen })}
            >
              <div className="relative">
                <span className="absolute -top-2 -right-3 size-6 flex items-center justify-center rounded-full">
                  {cartCounter}
                </span>
                <MdShoppingCart size={30} />
              </div>
            </div>
          )}

          <SearchBarDash
            className={`search-bar flex flex-wrap w-full gap-3 mb-7 backdrop-blur-md p-4 rounded-2xl ${
              show && "bg-gray-400/40"
            }`}
            onSearch={handleSearch}
            show={show}
            categories={categories?.mainCategories || []}
            subCategories={categories?.subCategories || []}
            filters={data?.filters || []}
          />

          {isLoading ? (
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5">
              {[...Array(8)].map((_, idx) => (
                <div
                  key={idx}
                  className="w-full py-6 px-10 rounded-2xl bg-slate-200 animate-pulse"
                >
                  <div className="h-52 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="text-center text-slate-400">لا يوجد منتجات.</p>
          ) : (
            <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  inDash={true}
                  product={product}
                  handleDelete={handleDelete}
                  updateState={updateState}
                  handleReport={handleReport}
                  currentPage={currentPage}
                />
              ))}
            </div>
          )}

          <div className="w-full flex justify-between items-center mt-4">
            <button
              onClick={handlePrevious}
              disabled={currentPage === 1 || isLoading}
              aria-label="Go to the previous page"
              className="disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none max-w-32 h-fit text-xs md:text-base py-2 md:py-3"
            >
              Previous
            </button>
            <p className="text-sm text-slate-500">
              Page {currentPage || 1} of {totalPages}
            </p>
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages || isLoading}
              className="disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none max-w-32 h-fit text-xs md:text-base py-2 md:py-3"
              aria-label="Go to the next page"
            >
              Next
            </button>
          </div>
        </div>

        {editIsOpen && (
          <ProductEditModal
            isOpen={editIsOpen}
            setIsOpen={updateState}
            product={currentProduct}
            categories={categories}
            brands={brands}
            editAct={editAct}
            sizes={sizes}
            colors={colors}
            tags={tags}
          />
        )}
      </SectionBox>
    </div>
  );
}
