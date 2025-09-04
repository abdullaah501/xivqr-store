import Image from "next/image";
import { FaTrashAlt } from "react-icons/fa";

export default function CartCard({ product, onRemove }) {

    return (
        <div className="w-full max-h-max bg-white/60 shadow-md rounded-lg p-2 flex gap-4">
            <div className="relative max-w-1/4 size-32">
                <Image
                    src={product?.images[0].url}
                    alt="hero"
                    className="w-full h-full aspect-square object-cover"
                    width={500}
                    height={500}
                />
            </div>

            <div className="w-3/4 flex gap-8 md:flex-row flex-col">
            <div className= "flex flex-col gap-2">
                <h2 className="text-lg font-semibold mb-2 line-clamp-2">{product?.title}</h2>
                <p className="text-slate-400">{product?.desc}</p>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Price:</span>
                    <span className="text-sm font-semibold">${product?.price}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Quantity:</span>
                    <span className="text-sm font-semibold">{product?.quantity}</span>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                { product?.selectedColor && 
                    (<div className="flex gap-2">
                    color: 
                    <span
                        style={{ backgroundColor: product?.selectedColor }}
                        className={`inline-block w-8 h-8 shadow hover:scale-110 transition-all hover:shadow-xl rounded-full`}
                    ></span>
                </div>)}

                {product?.selectedSize && (<div className="flex gap-2">
                    size: 
                    <span
                    >
                        {product?.selectedSize}
                    </span>
                </div>)}

            </div>

            </div>

            <div className="flex items-center cursor-pointer hover:text-rose-700" onClick={() => onRemove(product?._id)}>
                <FaTrashAlt />
            </div>
        </div>
    )
}
