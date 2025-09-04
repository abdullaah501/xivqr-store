"use client";
// store/pageStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

// Store للبيانات العامة (مش متخزنة في localStorage)
export const useProductStore = create((set) => ({
  page: null,
  user: null,
  categories: [],
  tags: [],
  sizes: [],
  brands: [],
  colors: [],
  setPage: (pageData) => set({ page: pageData }),
  setUser: (userData) => set({ user: userData }),
  setCategories: (categories) => set({ categories }),
  setSizes: (sizes) => set({ sizes }),
  setBrands: (brands) => set({ brands }),
  setColors: (colors) => set({ colors }),
  setTags: (tags) => set({ tags }),
}));

export const useCartStore = create(
  persist(
    (set) => ({
      cart: [],
      cartCounter: 0,
      setCart: (cart) => set({ cart }),
      setCartCounter: (counter) => set({ cartCounter: counter }),
      incrementCartCounter: () =>
        set((state) => ({ cartCounter: state.cartCounter + 1 })),
      decrementCartCounter: () =>
        set((state) => ({ cartCounter: state.cartCounter - 1 })),
      resetCart : () => set({ cart: [], cartCounter: 0 }),
    }),
    {
      name: "cart-storage", // اسم المفتاح في localStorage
      getStorage: () => localStorage,
      partialize: (state) => ({ cart: state.cart, cartCounter: state.cartCounter }), // هنخزن بس cart و cartCounter
    }
  )
);