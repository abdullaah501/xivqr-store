"use client";

import CategoryDropdown from "./CategoryDropdown";
import { useEffect } from "react";
import { useRef, useState } from "react";

// Skeleton for individual category buttons
const CategorySkeleton = ({ width = "w-20", delay = 0 }) => (
  <div className="animate-pulse" style={{ animationDelay: `${delay}ms` }}>
    <div className={`h-6 bg-gray-300 rounded ${width}`}></div>
  </div>
);

// Full menu skeleton
const DesktopCategoryMenuSkeleton = () => (
  <div className="hidden md:block bg-black/20">
    <div className="max-w-[1440px] mx-auto px-4 py-2 flex gap-8 relative overflow-x-auto scrollbar-hide">
      {/* Generate 6-8 skeleton buttons with varying widths */}
      <CategorySkeleton width="w-16" delay={0} />
      <CategorySkeleton width="w-24" delay={100} />
      <CategorySkeleton width="w-20" delay={200} />
      <CategorySkeleton width="w-28" delay={300} />
      <CategorySkeleton width="w-18" delay={400} />
      <CategorySkeleton width="w-22" delay={500} />
      <CategorySkeleton width="w-26" delay={600} />
      <CategorySkeleton width="w-20" delay={700} />
    </div>
  </div>
);

export default function DesktopCategoryMenu({ sectionsLinks, isLoading }) {
  const [openId, setOpenId] = useState(null);

  const wrapperRef = useRef();

  const toggleDropdown = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Show skeleton while loading or no data
  if (isLoading || !sectionsLinks || sectionsLinks.length === 0) {
    return <DesktopCategoryMenuSkeleton />;
  }

  return (
    <div className="hidden md:block bg-black/20">
      <div
        className="max-w-[1440px] mx-auto px-4 py-2 flex gap-8 relative"
        ref={wrapperRef}
      >
        {sectionsLinks.map((section) => (
          <CategoryDropdown
            key={section._id}
            section={section}
            isLoading={isLoading}
            isOpen={openId === section._id}
            onToggle={toggleDropdown}
            onLinkClick={() => setOpenId(null)}
          />
        ))}
      </div>
    </div>
  );
}
