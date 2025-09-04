"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCartStore } from "../store/productStore";
import toast from "react-hot-toast";
import api from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

export function useCart() {
  const { data } = useSession();
  const userId = data?.user?.id;

  const cart = useCartStore((state) => state.cart);
  const incrementCartCounter = useCartStore(
    (state) => state.incrementCartCounter
  );
  const decrementCartCounter = useCartStore(
    (state) => state.decrementCartCounter
  );
  const resetCart = useCartStore((state) => state.resetCart);
  const setCart = useCartStore((state) => state.setCart);

  const queryClient = useQueryClient();

  const [cartIndexMap, setCartIndexMap] = useState(new Map());
  const makeKey = (item) => `${item.productId}-${item.color}-${item.size}`;

  const clicks = useRef(0);

  const { mutate: syncWithServer } = useMutation({
    mutationFn: async ({ userId: id, dataToSend }) => {
      return await api.post("/cart/updateCart", {
        userId: id,
        cart: dataToSend,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
    onError: (error) => {
      console.error("Error syncing cart with server:", error);
    },
  });

  const debouncedSyncRef = useRef();

  const debouncedSync = useCallback((userId, updatedCart, delay = 700) => {
    if (debouncedSyncRef.current) {
      clearTimeout(debouncedSyncRef.current);
    }
    debouncedSyncRef.current = setTimeout(() => {
      syncWithServer({ userId, dataToSend: updatedCart });
    }, delay);
  }, []);

  useEffect(() => {
    const newMap = new Map();
    cart.forEach((p, i) => newMap.set(makeKey(p), i));
    setCartIndexMap(newMap);
  }, [cart]);

  const addToCart = (item) => {
    console.log("item🤬", item);
    
    clicks.current++;

    const key = makeKey(item);

    let updatedCart;

    if (cartIndexMap.has(key)) {
      if (clicks.current >= 3) {
        toast.error("استخدم زر + في صفحة العربة");
        return;
      }
      const existingIndex = cartIndexMap.get(key);

      updatedCart = [...cart];
      const currentQty = updatedCart[existingIndex].quantity;
      const newQty = currentQty + 1;

      const isOverQuantity = item.stock !== 0 ? newQty > item.stock : false;

      if (isOverQuantity) {
        toast.error("الكمية المطلوبة تتجاوز المخزون المتاح");
        return;
      }

      // التحقق من عدم تجاوز المخزون
      updatedCart[existingIndex].quantity = isOverQuantity
        ? item.stock
        : newQty;
    } else {
      clicks.current = 0;

      // إضافة المنتج الجديد مع التحقق من المخزون
      updatedCart = [
        ...cart,
        {
          ...item,
          // quantity: item.quantity > item.stock ? item.stock : item.quantity,
          quantity: item.quantity < 0 ? 1 : item.quantity,
        },
      ];
      incrementCartCounter();
    }

    setCart(updatedCart);

    // مزامنة مع قاعدة البيانات لو مسجل دخول

    if (userId) {
      const dataToSend = updatedCart.map((p) => ({
        key: p.key,
        code: p.code,
        productId: p.productId,
        color: p.color ?? null,
        size: p.size ?? null,
        quantity: p.quantity < 0 ? 1 : p.quantity,
      }));
      debouncedSync(userId, dataToSend, 100);
      // debouncedSync(userId, dataToSend);
    }
  };

  const removeFromCart = (key, color, size) => {
    const item = { productId: key, color, size };
    const indexKey = makeKey(item);
    if (!cartIndexMap.has(indexKey)) return;

    const index = cartIndexMap.get(indexKey);

    const updatedCart = cart.filter((_, i) => i !== index);

    setCart(updatedCart);
    decrementCartCounter();

    const updatedMap = new Map();
    updatedCart.forEach((p, i) => updatedMap.set(makeKey(p), i));
    setCartIndexMap(updatedMap);

    if (userId) {
      const dataToSend = updatedCart.map((p) => ({
        key: p.key,
        code: p.code,
        productId: p.productId,
        color: p.color ?? null,
        size: p.size ?? null,
        quantity: p.quantity < 0 ? 0 : p.quantity,
      }));
      debouncedSync(userId, dataToSend, 100);
    }
  };

  const clearCart = () => {
    resetCart();
    if (userId) {
      debouncedSync(userId, [], 0);
    }
  };

  // زيادة كمية منتج معين
  const increaseQuantity = (key, color, size) => {
    const item = { productId: key, color, size };
    const indexKey = makeKey(item);
    if (!cartIndexMap.has(indexKey)) return;

    const index = cartIndexMap.get(indexKey);

    const updatedCart = cart.map((item, i) => {
      if (i === index) {
        const newQuantity = item.quantity + 1;

        // التحقق من عدم تجاوز المخزون
        if (item.stock !== 0 ? newQuantity > item.stock : false) {
          toast.error("لا يمكن زيادة الكمية أكثر من المخزون المتاح");
          return item;
        }

        return {
          ...item,
          quantity: newQuantity,
        };
      }
      return item;
    });

    setCart(updatedCart);
    if (userId) {
      const dataToSend = updatedCart.map((p) => ({
        key: p.key,
        code: p.code,
        productId: p.productId,
        color: p.color ?? null,
        size: p.size ?? null,
        quantity: p.quantity < 0 ? 0 : p.quantity,
      }));
      debouncedSync(userId, dataToSend);
    }
  };

  // تقليل كمية منتج معين
  const decreaseQuantity = (key, color, size) => {
    const item = { productId: key, color, size };
    const indexKey = makeKey(item);
    if (!cartIndexMap.has(indexKey)) return;

    const index = cartIndexMap.get(indexKey);

    const updatedCart = cart.map((item, i) => {
      if (i === index) {
        const newQuantity = item.quantity - 1;

        // التحقق من عدم وصول الكمية لأقل من 1
        if (newQuantity !== 0 ? newQuantity < 1 : false) {
          toast.error("لا يمكن تقليل الكمية أقل من 1");
          return item;
        }

        return {
          ...item,
          quantity: newQuantity,
        };
      }
      return item;
    });

    setCart(updatedCart);
    if (userId) {
      const dataToSend = updatedCart.map((p) => ({
        key: p.key,
        code: p.code,
        productId: p.productId,
        color: p.color ?? null,
        size: p.size ?? null,
        quantity: p.quantity < 0 ? 0 : p.quantity,
      }));
      debouncedSync(userId, dataToSend);
    }
  };

  // تحديث كمية منتج معين مباشرة
  const updateQuantity = (id, color, size, newQuantity) => {
    // التحقق من صحة الكمية الجديدة
    if (newQuantity < 1) {
      toast.error("الكمية يجب أن تكون على الأقل 1");
      return;
    }
  };

  // حساب العدد الإجمالي للمنتجات في العربة
  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // حساب السعر الإجمالي للعربة
  const getTotalPrice = () => {
    return cart.reduce(
      (total, item) =>
        total +
        ((item.price ?? item.basePrice) -
          ((item.price ?? item.basePrice) * (item.discount || 0)) / 100) *
          item.quantity,
      0
    );
  };

  // التحقق من وجود منتج معين في العربة
  const isInCart = (key, color, size) => {
    const item = { productId: key, color, size };
    const indexKey = makeKey(item);

    if (cartIndexMap.has(indexKey)) {
      return true;
    }

    return false;
  };

  // الحصول على كمية منتج معين في العربة
  const getItemQuantity = (key, color, size) => {
    const item = { productId: key, color, size };
    const indexKey = makeKey(item);
    if (!cartIndexMap.has(indexKey)) return;

    const index = cartIndexMap.get(indexKey);

    const existing = cart.find((_, i) => i === index);
    return existing ? existing.quantity : 0;
  };

  const getCartInvoiceMessage = (note = "") => {
    if (!cart.length) {
      toast.error("🚫 السلة فارغة.");
      return;
    }

    let message = "🛒 فاتورة الطلب:\n\n";

    cart.forEach((item, index) => {
      const totalPrice =
        ((item.price ?? item?.basePrice) - (item.discount || 0)) *
        item.quantity;

      message += `${index + 1}️⃣ ${item.title}\n`;
      message += `🔹 الكود: ${item.code || "-"}\n`;
      message += `🎨 اللون: ${item.color?.title || "-"}\n`;
      message += `📏 المقاس: ${item.size?.title || "-"}\n`;
      message += `📦 الكمية: ${item.quantity} (المتاح: ${item.stock})\n`;
      message += `💰 السعر: ${item.price || item?.basePrice} - الخصم: ${
        item.discount || 0
      }\n`;
      message += `💵 الإجمالي: ${totalPrice}\n`;
      message += `----------------------\n`;
    });

    if (note) {
      message += `📝 ملاحظة: ${note}\n`;
    }

    const totalCartPrice = getTotalPrice();

    message += `\n💳 المجموع الكلي: ${totalCartPrice}`;

    return message;
  };

  return {
    addToCart,
    removeFromCart,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    updateQuantity,
    getTotalItems,
    getTotalPrice,
    getItemQuantity,
    isInCart,
    getCartInvoiceMessage,
  };
}
