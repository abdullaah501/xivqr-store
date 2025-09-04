"use client";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useProductStore } from "@/app/store/productStore";
import api from "@/lib/axios";
// import api from "./../lib/axios";

export default function useBrands() {
  const setBrands = useProductStore((state) => state.setBrands);

  const {
    data: brands = [],
    isLoading: loading,
    isError,
    error,
    refetch: refetchBrands,
  } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const { data } = await api.get(`/brands`);

      if (!data.success) {
        throw new Error(data.message || "Error fetching Brands");
      }
      setBrands(data?.data);
      return data?.data;
    },
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  if (isError) {
    toast.error(error.message);
  }

  return {
    loading,
    refetchBrands,
    brands,
  };
}
