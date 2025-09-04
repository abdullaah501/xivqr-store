"use client";
import { useCallback, useState } from "react";
import { usePageStore } from "@/app/store/pageStore";
import validator from 'validator';
import toast from "react-hot-toast";
import BuyItButton from "../ui/BuyItButton";

export default function ProductShowCard({ product }) {
    const setCart = usePageStore((state) => state.setCart);
    const incrementCartCounter = usePageStore((state) => state.incrementCartCounter);
    const page = usePageStore(state => state.page);
    const connectionNumber = page.buttons?.whatsapp ?? product.connectionNumber;
    const theme = page.theme?.btnsStyle;

    const [state, setState] = useState({
        selectedColor: "",
        selectedSize: "",
        quantity: "",
        address: "",
    });

    const { selectedColor, selectedSize, quantity, address } = state;

    const updateState = useCallback((updates) => {
        setState((prev) => ({ ...prev, ...updates }));
    }, []);

    const addToCart = () => {

        if (product.colors.length > 0 && selectedColor === "" || product.sizes.length > 0 && selectedSize === "") {
            toast.error("Please fill all the fields");
            return;
        }

        const cart = JSON.parse(localStorage.getItem("cartItems")) || [];
        const phoneNumber = connectionNumber.includes("+")
            ? connectionNumber.split("+")[1]
            : connectionNumber; // Correctly formatted WhatsApp number

        const existingProduct = cart.find((item) =>
            item.code === product.code &&
            item.selectedColor === selectedColor &&
            item.selectedSize === selectedSize
        );

        const newQuantity = parseInt(validator.escape(quantity)) || 1;
        const dataToSend = {
            _id: product._id,
            code: product.code,
            price: product.price,
            connectionNumber: phoneNumber,
            title: product.title,
            images: product.images,
            selectedColor: validator.escape(selectedColor),
            selectedSize: validator.escape(selectedSize),
            address: validator.escape(address)
        };

        if (existingProduct) {
            existingProduct.quantity = newQuantity > 0
                ? newQuantity + existingProduct.quantity
                : existingProduct.quantity + 1;
            setCart(cart)
            toast.success(`increment quantity by ${newQuantity}!`);
        } else {
            cart.push({ ...dataToSend, quantity: newQuantity ?? 1 });
            setCart(cart)
            incrementCartCounter();
            toast.success("Product added to cart!");
        }
        localStorage.setItem("cartItems", JSON.stringify(cart));
    }

    const handleWhatsAppRedirect = () => {
        if (product.colors.length > 0 && selectedColor === "" || product.sizes.length > 0 && selectedSize === "") {
            toast.error("Please fill all the fields");
            return;
        }

        const phoneNumber = connectionNumber.includes("+")
            ? connectionNumber.split("+")[1]
            : connectionNumber;

        let message = "🛒 *New Order*:\n\n";

        message += `${1}️ *${product.title}*\n`;
        message += `   Code: ${product.code}\n`;
        message += `   Size: ${validator.escape(selectedSize)}\n`;
        message += `   Quantity: ${parseInt(validator.escape(quantity))}\n`;
        message += `   Address: ${validator.escape(address)}\n`;
        message += `   Color: ${validator.escape(selectedColor)}\n\n`;


        const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
            message
        )}`;
        window.open(url, "_blank");
    };

    return (
        <>
            <div className="flex flex-col justify-center gap-4 space-y-4 py-5 w-full">
                <p className="">Description: {product?.desc}</p>
                <p className="">Category: {product?.category}</p>

                {product?.colors?.length > 0 && (
                    <div className=" flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            Colors:
                            <div className="flex items-center gap-2">
                                {product?.colors?.map((color, index) => (
                                    <span
                                        onClick={() => updateState({ selectedColor: color.color })}
                                        key={color.key}
                                        style={{ backgroundColor: color.color }}
                                        className={`${selectedColor === color.color ? "ring-2 ring-offset-2 ring-blue-400" : ""} cursor-pointer inline-block w-8 h-8 shadow hover:scale-110 transition-all hover:shadow-xl rounded-full`}
                                    ></span>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                {product?.sizes?.length > 0 && (
                    <div className=" flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            Sizes:
                            {product?.sizes?.map((size, index) => (
                                <div key={size}>
                                    <span onClick={() => updateState({ selectedSize: size })}
                                        className={`${selectedSize === size ? "border-b-4 border-blue-400" : ""} cursor-pointer`}>
                                        {size}

                                    </span>
                                    {index !== product.sizes.length - 1 && (
                                        <span className="ml-2">|</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}


                {!product?.embed && (
                    <>
                        <div className="w-full flex flex-col py-2">
                            <input
                                id="quantity"
                                type="number"
                                className="p-2 rounded border border-gray-300 shadow-md bg-white/60 focus:outline-none"
                                placeholder="quantity"
                                value={quantity}
                                onChange={(e) => updateState({ quantity: e.target.value })}
                            />
                        </div>

                        <div className="w-full flex flex-col py-2">
                            <input
                                id="address"
                                type="text"
                                className="p-2 rounded border border-gray-300 shadow-md bg-white/60 focus:outline-none"
                                placeholder="Enter your delivery address"
                                value={address}
                                onChange={(e) => updateState({ address: e.target.value })}
                            />
                        </div>
                    </>
                )}

            </div>
            <BuyItButton addToCart={addToCart} onSubmit={handleWhatsAppRedirect} url={product?.url} theme={theme} />
        </>
    )
}
