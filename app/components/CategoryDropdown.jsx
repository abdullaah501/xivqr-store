"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

// Clean skeleton for category button
const CategoryButtonSkeleton = ({ width = "w-20" }) => (
  <div className="relative">
    <div className={`h-5 bg-gray-300 rounded animate-pulse ${width}`}></div>
  </div>
);

// Clean skeleton for dropdown menu
const DropdownSkeleton = ({ itemCount = 4 }) => (
  <div className="absolute right-0 mt-2 bg-white shadow-lg rounded-md p-2 space-y-1 z-50 min-w-[150px]">
    {[...Array(itemCount)].map((_, index) => (
      <div key={index} className="px-2 py-1">
        <div
          className={`h-4 bg-gray-200 rounded animate-pulse ${
            index === 0
              ? "w-24"
              : index === 1
              ? "w-20"
              : index === 2
              ? "w-28"
              : "w-16"
          }`}
        ></div>
      </div>
    ))}
  </div>
);

export default function CategoryDropdown({
  section,
  isOpen,
  isLoading,
  onToggle,
  onLinkClick,
}) {
  const router = useRouter();

  const handleButtonClick = () => {
    if (section?.subCategories?.length === 0) {
      // No subcategories → navigate to main category route
      router.push(
        `/categories/${section._id}?name=${encodeURIComponent(
          section.name
        )}&type=category`
      );
    } else if (!isOpen) {
      // First click → just open dropdown
      onToggle(section._id);
    } else {
      // Second click → navigate to main category route
      router.push(
        `/categories/${section._id}?name=${encodeURIComponent(
          section.name
        )}&type=category`
      );
    }
  };

  // Show skeleton while loading
  if (isLoading || !section) {
    return <CategoryButtonSkeleton />;
  }

  return (
    <div className="relative">
      <button
        onClick={handleButtonClick}
        className={`text-white font-medium text-sm transition ${
          isOpen ? "text-primary-yellow" : ""
        }`}
      >
        {section.name}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 bg-white shadow-lg rounded-md p-2 space-y-1 z-50 min-w-[150px]">
          {section?.subCategories?.length > 0 ? (
            section.subCategories.map((link) => (
              <Link
                key={link._id}
                href={`/categories/${link._id}?name=${encodeURIComponent(
                  link.name
                )}&type=subCategory`}
                onClick={onLinkClick}
                className="block text-sm text-gray-800 hover:text-primary-blue px-2 py-1"
              >
                {link.name}
              </Link>
            ))
          ) : (
            <DropdownSkeleton itemCount={3} />
          )}
        </div>
      )}
    </div>
  );
}
