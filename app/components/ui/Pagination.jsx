// import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
// If you don't have heroicons, you can use react-icons instead:
// import { IoChevronBack, IoChevronForward } from "react-icons/io5";

import { IoChevronBack, IoChevronForward } from "react-icons/io5";

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
  className = "",
}) => {
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else {
      if (totalPages > 1) {
        rangeWithDots.push(totalPages);
      }
    }

    return rangeWithDots;
  };

  const handlePageClick = (page) => {
    if (
      page !== "..." &&
      page !== currentPage &&
      page >= 1 &&
      page <= totalPages
    ) {
      onPageChange(page);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div
      className={`py-4 px-4 sm:px-6 border-[0.5px] border-border-gray bg-white ${className}`}
    >
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-primary-gray">
        {/* Results info */}
        <div className="text-center sm:text-right">
          عرض {startItem} - {endItem} من {totalItems} منتجات
        </div>

        {/* Pagination controls */}
        <div className="flex items-center gap-2">
          {/* Previous button */}
          <button
            onClick={handlePrevious}
            disabled={currentPage === 1}
            className={`flex items-center gap-1 px-3 py-2 border-[0.5px] border-border-gray text-sm font-medium transition-colors ${
              currentPage === 1
                ? "text-primary-gray/50 cursor-not-allowed"
                : "text-primary-gray hover:bg-gray-50"
            }`}
          >
            <IoChevronBack className="h-4 w-4" />
            {/* If using react-icons: <IoChevronForward className="h-4 w-4" /> */}
            السابق
          </button>

          {/* Page numbers */}
          <div className="flex items-center">
            {getVisiblePages().map((page, index) => (
              <button
                key={index}
                onClick={() => handlePageClick(page)}
                disabled={page === "..."}
                className={`min-w-[40px] h-10 flex items-center justify-center border-t border-b border-border-gray text-sm font-medium transition-colors ${
                  page === currentPage
                    ? "bg-primary-gray text-white"
                    : page === "..."
                    ? "text-primary-gray/50 cursor-default"
                    : "text-primary-gray hover:bg-gray-50"
                } ${index === 0 ? "border-l border-border-gray" : ""} ${
                  index === getVisiblePages().length - 1
                    ? "border-r border-border-gray"
                    : "border-r border-border-gray"
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          {/* Next button */}
          <button
            onClick={handleNext}
            disabled={currentPage === totalPages}
            className={`flex items-center gap-1 px-3 py-2 border-[0.5px] border-border-gray text-sm font-medium transition-colors ${
              currentPage === totalPages
                ? "text-primary-gray/50 cursor-not-allowed"
                : "text-primary-gray hover:bg-gray-50"
            }`}
          >
            التالي
            <IoChevronForward className="h-4 w-4" />
            {/* If using react-icons: <IoChevronForward className="h-4 w-4" /> */}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
