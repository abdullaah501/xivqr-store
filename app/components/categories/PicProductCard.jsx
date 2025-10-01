import React from 'react'
import Image from "next/image";

export default function PicProductCard({product}) {
  return (
    <div className="aspect-square border border-gray-300 overflow-clip h-[300px] w-[300px]">
      <Image src={product?.image} alt={product?.name} height={300} width={300} className="w-full h-full object-cover" />
    </div>
  )
}
