"use client";
import React, { useRef, useState, useEffect } from "react";
import PicProductCard from "./PicProductCard";
import { MdKeyboardArrowRight, MdKeyboardArrowLeft } from "react-icons/md";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";
import Link from "next/link";

const products = [
  { id: 1, name: "New Collection", price: 100, image: "/products/pic-1.jpg" },
  { id: 2, name: "New Collection 2", price: 200, image: "/products/pic-2.jpg" },
  { id: 3, name: "New Collection 3", price: 300, image: "/products/pic-3.jpg" },
  { id: 4, name: "New Collection", price: 100, image: "/products/pic-4.jpg" },
  { id: 5, name: "New Collection 2", price: 200, image: "/products/pic-1.jpg" },
  { id: 6, name: "New Collection 3", price: 300, image: "/products/pic-2.jpg" },
];

export default function NewCollectionSection() {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;

    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 336;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    // Initial check
    checkScroll();

    // Update on scroll
    container.addEventListener("scroll", checkScroll);

    // Update on resize
    window.addEventListener("resize", checkScroll);

    return () => {
      container.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  return (
    <section className="md:mx-auto flex max-md:flex-col max-w-[1500px] gap-4 my-16 min-h-[258px]">
      <div className="lg:w-1/3 flex flex-col gap-7 justify-between">
        <div>
          <h5 className="text-5xl w-1/4 text-black/80 font-bold">
            New Collection
          </h5>
          <p>
            Summer <br /> 2024
          </p>
        </div>
        <div className="flex justify-between">
          <Link
            href="/collections/new"
            className="bg-[#D9D9D9] text-black p-2 w-3/5 flex items-center justify-between"
          >
            Shop Now <HiOutlineArrowNarrowRight />
          </Link>
          <div className="flex">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`border border-[#D9D9D9] p-2 h-full w-10 flex justify-center items-center ${
                canScrollLeft ? "text-black" : "text-gray-400 cursor-not-allowed"
              }`}
            >
              <MdKeyboardArrowLeft />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`border border-[#D9D9D9] p-2 h-full w-10 flex justify-center items-center ${
                canScrollRight
                  ? "text-black"
                  : "text-gray-400 cursor-not-allowed"
              }`}
            >
              <MdKeyboardArrowRight />
            </button>
          </div>
        </div>
      </div>

      {/* scrolling container */}
      <div
        ref={scrollRef}
        className="flex-1 flex gap-9 scrollbar-hide overflow-x-auto scroll-smooth items-stretch"
      >
        {products.map((product) => (
          <div key={product.id} className="shrink-0">
            <PicProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
