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
    : [
        "/images/carousel-1.webp",
        "/images/carousel-2.webp",
        "/images/carousel-3.webp",
      ];

  const [loaded, setLoaded] = useState(false);

  const [sliderRef] = useKeenSlider(
    {
      loop: true,
      drag: true,
      slides: { perView: 1, spacing: 12 },
      created() {
        setLoaded(true); // mark slider ready
      },
    },
    [AutoplayPlugin(3000)]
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
            className="keen-slider__slide flex justify-center items-center"
          >
            <Image
              src={src}
              alt={`Slide ${i + 1}`}
              width={1450} // max width
              height={600} // pick a reasonable height
              className="rounded-2xl shadow-lg object-contain h-auto w-full"
              sizes="(max-width: 768px) 100vw, 800px"
              priority={i === 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
