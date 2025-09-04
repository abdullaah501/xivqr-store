"use client";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useProductStore } from "@/app/store/productStore";
import api from "@/lib/axios";
// import api from "./../lib/axios";

export default function useTags() {
  const setTags = useProductStore((state) => state.setTags);

  const {
    data: tags = [],
    isLoading: loading,
    isError,
    error,
    refetch: refetchTags,
  } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { data } = await api.get(`/tags`);

      if (!data.success) {
        throw new Error(data.message || "Error fetching Tags");
      }
      setTags(data?.data);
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
    refetchTags,
    tags,
  };
}
