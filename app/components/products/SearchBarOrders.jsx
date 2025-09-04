import { useForm } from "react-hook-form";
import { useCallback, useEffect } from "react";
import validator from "validator";
import debounce from "@/lib/debounce";

export default function SearchBarOrders({ onChange, defaultValues = {} }) {
  const {
    register,
    watch,
    formState: { isDirty },
  } = useForm({
    defaultValues: {
      search: "",
      sortOrder: "newest",
      filter: "pending",
      ...defaultValues,
    },
  });

  const values = watch();

  const debouncedSearch = useCallback(
    debounce((data) => {
      const sanitizedData = {
        search: validator.escape(data.search.trim()),
        sortOrder: validator.escape(data.sortOrder),
        filter: validator.escape(data.filter),
      };
      onChange?.(sanitizedData);
    }, 700),
    [onChange]
  );

  useEffect(() => {
    debouncedSearch(values);
  }, [values.search, values.sortOrder, values.filter, debouncedSearch]);


  return (
    <div className="flex items-center gap-4 w-full max-w-xl">
      {/* Search Input */}
      <input
        {...register("search")}
        type="text"
        placeholder="Search by name or email..."
        className="flex-1 p-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {/* Sort Dropdown */}
      <select
        {...register("sortOrder")}
        className="p-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
      </select>

      <select
        {...register("filter")}
        className="p-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>
    </div>
  );
}
