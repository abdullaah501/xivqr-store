import { useCallback, useRef } from "react";
import { useCartStore } from "../store/productStore";

function arraysAreEqualByKeyProps(arr1, arr2) {
  if (arr1 === arr2) return true;
  if (!arr1 || !arr2 || arr1.length !== arr2.length) return false;

  const map1 = new Map(arr1.map((a) => [a.key, a]));
  for (const b of arr2) {
    const a = map1.get(b.key);
    if (
      !a ||
      a.price !== b.price ||
      a.quantity !== b.quantity ||
      a.discount !== b.discount
    ) {
      return false;
    }
  }
  return true;
}

export default function useUpdateCartItems() {
  const setCart = useCartStore((state) => state.setCart);

  const cacheRef = useRef({
    items: null,
    map: new Map(),
  });

  return useCallback(
    (items, isUserCart) => {
      if (!items || items.length === 0) return;

      const cart = useCartStore.getState().cart;
      let mapToUse = cacheRef.current.map;

      if (!arraysAreEqualByKeyProps(cacheRef.current.items, items)) {
        mapToUse.clear();
        for (const item of items) {
          mapToUse.set(item.key, item);
        }
        cacheRef.current.items = items;

        const updatedCart = cart.map((item) => {
          const newObj = mapToUse.get(item.key);
          const setObj =
            newObj && !isUserCart
              ? {
                  ...item,
                  price: newObj.price,
                  discount: newObj.discount,
                  stock: newObj?.stock ?? Infinity,
                }
              : newObj && isUserCart
              ? newObj
              : item;

          return setObj;
        });
        setCart(updatedCart);
      }
    },
    [setCart]
  );
}
