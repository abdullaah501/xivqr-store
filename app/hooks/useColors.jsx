"use client";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useProductStore } from "@/app/store/productStore";
import api from "@/lib/axios";
// import api from "./../lib/axios";

export default function useColors() {
  const setColors = useProductStore((state) => state.setColors);

  const {
    data: colors = [],
    isLoading: loading,
    isError,
    error,
    refetch: refetchColors,
  } = useQuery({
    queryKey: ["colors"],
    queryFn: async () => {
      const { data } = await api.get(`/colors`);

      if (!data.success) {
        throw new Error(data.message || "Error fetching Colors");
      }
      setColors(data?.data);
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
    refetchColors,
    colors,
  };
}
