import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useProductStore } from "@/app/store/productStore";
import api from '@/lib/axios';
// import api from './../lib/axios';

export default function useSizes() {
  const setSizes = useProductStore((state) => state.setSizes);
  
  const {
    data: sizes = [],
    isLoading: loading,
    refetch: refetchSizes,
    isError,
    error,
  } = useQuery({
    queryKey: ['sizes'],

    queryFn: async () => {
      const {data} = await api.get(`/sizes`);

      if (!data.success) {
        throw new Error(result.message || "Error fetching Sizes");
      }

      
      setSizes(data?.data);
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
    refetchSizes,
    sizes,
  };
}
