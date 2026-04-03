"use client";

import { create } from "zustand";
import { CartItem, Product } from "@/types";

interface CartStore {
  items: CartItem[];
  savedPrices: Record<string, number>; // barcode -> price
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
  increaseQty: (id: string) => void;
  decreaseQty: (id: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
  totalGST: () => number;
  grandTotal: () => number;
  savePrice: (barcode: string, price: number) => void;
  getSavedPrice: (barcode: string) => number | null;
}

// Load initial prices from localStorage
const loadSavedPrices = (): Record<string, number> => {
  if (typeof window === "undefined") return {};
  try {
    const saved = localStorage.getItem("billeasy_prices");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  savedPrices: loadSavedPrices(),

  savePrice: (barcode, price) => {
    set((state) => {
      const newPrices = { ...state.savedPrices, [barcode]: price };
      if (typeof window !== "undefined") {
        localStorage.setItem("billeasy_prices", JSON.stringify(newPrices));
      }
      return { savedPrices: newPrices };
    });
  },

  getSavedPrice: (barcode) => {
    return get().savedPrices[barcode] || null;
  },

  addItem: (product) => {
    const existing = get().items.find((i) => i.id === product.id);
    if (existing) {
      set((state) => ({
        items: state.items.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      }));
    } else {
      set((state) => ({
        items: [...state.items, { ...product, quantity: 1 }],
      }));
    }
  },

  removeItem: (id) => {
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
  },

  increaseQty: (id) => {
    set((state) => ({
      items: state.items.map((i) =>
        i.id === id ? { ...i, quantity: i.quantity + 1 } : i
      ),
    }));
  },

  decreaseQty: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    if (item.quantity === 1) {
      get().removeItem(id);
    } else {
      set((state) => ({
        items: state.items.map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - 1 } : i
        ),
      }));
    }
  },

  clearCart: () => set({ items: [] }),

  totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

  subtotal: () =>
    get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  totalGST: () =>
    get().items.reduce(
      (sum, i) => sum + (i.price * i.quantity * i.gstRate) / 100,
      0
    ),

  grandTotal: () => get().subtotal() + get().totalGST(),
}));
