import Image from "next/image";
import React from "react";

export default function Banner({ banner }) {
  return (
    <div className="rounded-2xl overflow-clip mx-auto w-fit my-20">
      <Image
        src={`/api/upload/proxyImage?key=${encodeURIComponent(
          banner[0]?.cloudId
        )}`}
        className="max-h-[400px] object-cover"
        alt={"Banner"}
        width={1440}
        height={720}
      />
    </div>
  );
}
