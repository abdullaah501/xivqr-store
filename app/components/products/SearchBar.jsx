"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { CiSearch } from "react-icons/ci";

export default function SearchBar({ className }) {
  const { register, handleSubmit, reset } = useForm();
  const router = useRouter();

  const handleSearch = (data) => {
    const { search, sort, ...filters } = data;

    const queryParams = new URLSearchParams({
      ...(search && { search }),
      ...(sort && { sort }),
      filters: JSON.stringify(
        Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v && v !== "")
        )
      ),
    });

    router.push(`/search?limit=24&${queryParams.toString()}`);
  };

  const resetAll = () => {
    reset();
    router.push(`/search`);
  };

  return (
    <div
      className={` flex-1 mx-4 rounded-lg overflow-hidden ${className || ""}`}
    >
      <form
        onSubmit={handleSubmit(handleSearch)}
        className="flex bg-white h-10"
      >
        <input
          type="text"
          placeholder="Search"
          {...register("search")}
          className="p-2 flex-1 outline-none text-sm"
        />
        <button
          type="submit"
          className="bg-primary-yellow text-black px-4 flex items-center justify-center"
        >
          <CiSearch size={24} />
        </button>
      </form>
    </div>
  );
}
