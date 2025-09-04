"ues client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";

export default function FilterSidebar({
  filtersData,
  onFilterSelect,
  onResetFilters,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // const handleFilterSelect = (filterKey, filterValue) => {
  //   const params = new URLSearchParams(searchParams);

  //   // Set or replace filter value
  //   params.set(filterKey, filterValue);

  //   // Push to new URL without full refresh
  //   router.push(?${params.toString()});
  // };

  const renderSection = (
    title,
    key,
    items,
    labelKey = "title",
    paramKey,
    buttonValue
  ) => {
    if (!items || items.length === 0) return null;

    // Read current filters from URL to show checked state
    let selectedFilters = {};
    const filtersParam = searchParams.get("filters");
    if (filtersParam) {
      try {
        selectedFilters = JSON.parse(filtersParam);
      } catch {
        selectedFilters = {};
      }
    }

    return (
      <div key={key} className="mt-4 space-y-2">
        <button
          onClick={() => toggleSection(key)}
          className="flex items-center justify-between w-full font-medium text-gray-700 hover:text-black transition"
        >
          <span>{title}</span>
          {expandedSections[key] ? <IoChevronUp /> : <IoChevronDown />}
        </button>

        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            expandedSections[key] ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <ul className="pl-3 mt-2 space-y-2">
            {items.map((item) => {
              const isChecked =
                paramKey === "tags"
                  ? selectedFilters.tags?.includes(item[buttonValue])
                  : selectedFilters[paramKey] === item[buttonValue];

              return (
                <li
                  key={item._id}
                  className="text-gray-600 hover:text-black cursor-pointer flex items-center gap-2 text-sm"
                >
                  {paramKey === "tags" ? (
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        onFilterSelect(paramKey, item[buttonValue])
                      }
                    />
                  ) : (
                    item.hex && (
                      <span
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: item.hex }}
                      ></span>
                    )
                  )}
                  <span
                    onClick={
                      paramKey !== "tags"
                        ? () => onFilterSelect(paramKey, item[buttonValue])
                        : undefined
                    }
                  >
                    {item[labelKey]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  };
  const handleResetFilters = () => {
    const params = new URLSearchParams(searchParams);

    // Remove the filters param
    params.delete("filters");

    router.push(`?${params.toString()}`);
  };

  const { brands, colors, sizes, tags } = filtersData || {};

  return (
    <div className="w-full bg-white py-5 px-2 border-[0.5px] border-border-gray">
      <div className="flex items-center justify-between">
        <span className="text-xl font-bold text-primary-gray">الفلاتر</span>
        <button
          onClick={onResetFilters || handleResetFilters}
          className="text-sm text-red-500 hover:underline"
        >
          إعادة تعيين
        </button>
      </div>

      {renderSection("الماركات", "brands", brands, "title", "brandId", "_id")}
      {renderSection("الألوان", "colors", colors, "title", "colorId", "_id")}
      {renderSection("المقاسات", "sizes", sizes, "title", "sizeId", "_id")}
      {renderSection("الوسوم", "tags", tags, "title", "tags", "_id")}
    </div>
  );
}
