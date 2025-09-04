"use client";
import Image from "next/image";
import React, { useRef, useState, useEffect } from "react";

// Skeleton component for loading state
const ImageSkeleton = () => (
  <div className="w-full h-full bg-gray-200 animate-pulse rounded flex items-center justify-center">
    <div className="text-gray-400">
      <svg
        className="w-12 h-12 md:w-16 md:h-16"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
      </svg>
    </div>
  </div>
);

export default function ZoomGallery({ images }) {
  const [activeImage, setActiveImage] = useState(images?.[0] || null);
  const containerRef = useRef(null);
  const lensRef = useRef(null);
  const zoomRef = useRef(null);
  const zoomFactor = 2;

  const handleMouseMove = (e) => {
    // Don't handle mouse move if no active image
    if (!activeImage?.cloudId) return;

    const container = containerRef.current;
    const lens = lensRef.current;
    const zoom = zoomRef.current;
    if (!container || !lens || !zoom) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const lensWidth = lens.offsetWidth;
    const lensHeight = lens.offsetHeight;

    let lensX = x - lensWidth / 2;
    let lensY = y - lensHeight / 2;
    lensX = Math.max(0, Math.min(lensX, rect.width - lensWidth));
    lensY = Math.max(0, Math.min(lensY, rect.height - lensHeight));

    lens.style.left = `${lensX}px`;
    lens.style.top = `${lensY}px`;
    lens.style.display = "block";
    zoom.style.display = "block";

    const bgPosX = (lensX / (rect.width - lensWidth)) * 100;
    const bgPosY = (lensY / (rect.height - lensHeight)) * 100;

    zoom.style.backgroundPosition = `${bgPosX}% ${bgPosY}%`;
  };

  const handleMouseLeave = () => {
    if (lensRef.current) lensRef.current.style.display = "none";
    if (zoomRef.current) zoomRef.current.style.display = "none";
  };

  useEffect(() => {
    if (images && images.length && !activeImage?.cloudId) {
      setActiveImage(images[0]);
    }
  }, [images, activeImage]);

  useEffect(() => {
    if (zoomRef.current && activeImage?.cloudId) {
      zoomRef.current.style.backgroundImage = `url(/api/upload/proxyImage?key=${encodeURIComponent(
        activeImage.cloudId
      )})`;
    }
  }, [activeImage]);

  return (
    <div
      className="flex relative flex-col md:flex-row lg:flex-1 gap-6 p-4 md:border-[0.5px] border-border-gray w-full max-xl:max-w-fit h-fit max-w-full mx-auto"
      dir="ltr"
    >
      {/* Image + Zoom */}
      <div className="flex gap-4 justify-center w-full">
        {/* Main Image */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="relative w-full md:w-[400px] h-[300px] md:h-[400px] lg:h-[500px] overflow-hidden rounded"
        >
          {activeImage?.cloudId ? (
            <Image
              src={`/api/upload/proxyImage?key=${encodeURIComponent(
                activeImage.cloudId
              )}`}
              width={500}
              height={500}
              alt="Main Product"
              className="w-full h-full object-contain"
            />
          ) : (
            <ImageSkeleton />
          )}

          {/* Only show lens if there's an active image */}
          {activeImage?.cloudId && (
            <div
              ref={lensRef}
              className="absolute w-24 h-24 md:w-32 md:h-32 bg-black/5 border-2 border-blue-400 pointer-events-none rounded"
              style={{ display: "none" }}
            ></div>
          )}
        </div>

        {/* Zoom Box (hidden on small screens and when no active image) */}
        {activeImage?.cloudId && (
          <div
            ref={zoomRef}
            className="hidden md:block absolute lg:top-0 lg:right-full top-full mt-4 xl:mr-4 w-[300px] h-[300px] lg:w-[500px] lg:h-[500px] rounded-lg z-50"
            style={{
              backgroundImage: `url(/api/upload/proxyImage?key=${encodeURIComponent(
                activeImage.cloudId
              )})`,
              backgroundSize: `${500 * zoomFactor}px ${500 * zoomFactor}px`,
              backgroundPosition: "center center",
              backgroundOrigin: "border-box",
              backgroundSize: "cover",
              backgroundRepeat: "no-repeat",
              backgroundColor: "#fff",
              border: "4px solid #2563eb",
              boxShadow: "0 0 30px rgba(0, 0, 0, 0.4)",
              display: "none",
            }}
          />
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex md:flex-col scrollbar-hide flex-row gap-3 overflow-x-auto md:overflow-y-auto md:max-h-[500px] w-full md:w-[60px]">
        {images && images.length > 0 ? (
          images.map((img, i) => (
            <Image
              key={i}
              src={`/api/upload/proxyImage?key=${encodeURIComponent(
                img?.cloudId
              )}`}
              alt={`Thumbnail ${i + 1}`}
              width={60}
              height={60}
              onClick={() => setActiveImage(img)}
              className={`cursor-pointer rounded border aspect-square w-[60px] h-[60px] object-cover transition duration-200 ${
                img.cloudId === activeImage.cloudId
                  ? "border-blue-500 shadow-md"
                  : "border-gray-300 hover:border-blue-300"
              }`}
            />
          ))
        ) : (
          // Skeleton thumbnails when no images
          <>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-[60px] h-[60px] bg-gray-200 animate-pulse rounded border border-gray-300"
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
