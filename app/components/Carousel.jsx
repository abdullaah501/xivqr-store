"use client";

import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import Image from "next/image";
import { AutoplayPlugin } from "@/lib/AutoplayPlugin";
import { useState } from "react";

export default function Carousel({ pics = [] }) {
  const images = pics.length
    ? pics.map(
        (p) => `/api/upload/proxyImage?key=${encodeURIComponent(p?.cloudId)}`
      )
    : ["/images/shoe-1.webp", "/images/shoe-2.png", "/images/shoe-3.png"];

  const [loaded, setLoaded] = useState(false);

  const [sliderRef] = useKeenSlider(
    {
      loop: true,
      drag: true,
      slides: { perView: 1, spacing: 12 },
      created() {
        setLoaded(true); // mark slider ready
      },
    }
    // [AutoplayPlugin(3000)]
  );

  return (
    <div className="w-full max-w-[1450px] mx-auto mt-10">
      {/* Skeleton */}
      {!loaded && (
        <div className="animate-pulse h-[250px] bg-gray-200 rounded-2xl"></div>
      )}

      <div
        ref={sliderRef}
        className={`keen-slider ${!loaded ? "opacity-0" : ""}`}
      >
        {images.map((src, i) => (
          <div
            key={i}
            className="keen-slider__slide flex justify-center items-center relative"
          >
            {/* Big Background Text */}
            <span className=" absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-nowrap font-bold text-[#4A4C6C2B] z-[-1] text-[60px] sm:text-[100px] md:text-[150px] lg:text-[200px] xl:text-[250px]">
              SHOP ALL
            </span>

            {/* Top-left Text */}
            <span className="absolute top-4 sm:top-6 md:top-7 left-6 sm:left-20 md:left-32 lg:left-48 text-nowrap font-bold text-[#181818] z-[-1] text-sm sm:text-base md:text-lg lg:text-xl">
              ADJUSTABLE
            </span>

            {/* Bottom-right Text */}
            <span className="absolute bottom-4 sm:bottom-6 md:bottom-7 right-6 sm:right-20 md:right-32 lg:right-48 text-nowrap font-bold text-[#181818] z-[-1] text-sm sm:text-base md:text-lg lg:text-xl">
              SOFT PAD
            </span>

            {/* Slide Image */}
            <Image
              src={src}
              alt={`Slide ${i + 1}`}
              width={1450}
              height={600}
              className="rounded-2xl shadow-lg object-contain w-full h-auto max-h-[250px] sm:max-h-[350px] md:max-h-[450px] lg:max-h-[550px] xl:max-h-[650px]"
              sizes="(max-width: 768px) 100vw, 800px"
              priority={i === 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
