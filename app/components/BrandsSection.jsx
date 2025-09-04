"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import useBrands from "../hooks/useBrands";

export default function BrandsSection() {
  const { loading, brands } = useBrands();
  return (
    <div>
      <h2 className="text-3xl font-semibold mx-auto text-center">
        تسوق حسب الماركة
      </h2>

      <div>
        {loading && (
          <div className="size-10 animate-spin border-2 my-10 mx-auto border-primary-green border-t-transparent rounded-full" />
        )}

        {!loading && (
          <div className="flex items-center gap-5 max-w-[1500px] my-5 mx-auto overflow-x-auto scrollbar-hide">
            {brands.map((brand) => (
              <div key={brand._id} className="min-w-[150px] max-w-[150px]">
                <Link
                  href={`/brand/${brand?._id}?name=${brand?.title}`}
                  className="w-fit"
                >
                  <Image
                    src={`/api/upload/proxyImage?key=${encodeURIComponent(
                      brand?.thumbnail?.cloudId
                    )}`}
                    alt={brand?.title}
                    title={brand?.title}
                    width={200}
                    height={200}
                  />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
