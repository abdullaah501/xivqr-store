import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
// import api from './../lib/axios';

const fetchCategories = async (type) => {
  const {data} = await api.get(`/categories?dataType=${type}`);

  
  if (!data?.success) {
    throw new Error(data.message || "Error fetching Categories");
  }
  // setCategories(data?.data);
  return data?.data;
};

export default function useCategories(type) {
  const {
    data: categories = [],
    isLoading: loading,
    isError,
    error,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: () => fetchCategories(type),
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  if (isError) {
    toast.error(error.message);
  }

  return {
    loading,
    categories,
    refetchCategories
  };
}
