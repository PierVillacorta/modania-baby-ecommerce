import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartProduct, Product } from "../types/types";
import type { AuhtResponse } from "./authStore";

type CartItemKey = {
  product_id: Product["product_id"];
  product_name?: Product["product_name"];
  selected_size?: string;
};

type CartState = {
  cart: CartProduct[];
  addProduct: (product: CartProduct | Product) => AuhtResponse;
  deleteProduct: (id: Product["product_id"], variantName?: string) => void;
  increaseQuantity: (id: Product["product_id"], variantName?: string) => void;
  decreaseQuantity: (id: Product["product_id"], variantName?: string) => void;
  clearCart: () => void;
  getTotal: () => number;
};

const matchesItem = (item: CartProduct, target: CartItemKey): boolean => {
  if (item.product_id !== target.product_id) return false;
  if (target.product_name) {
    return item.product_name === target.product_name;
  }
  if (target.selected_size) {
    return item.selected_size === target.selected_size;
  }
  return true;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],

      addProduct: (product) => {
        if (product.stock <= 0) {
          return { success: false, message: "Producto sin stock disponible" };
        }

        const hasOffer =
          product.offer_price != null &&
          product.offer_price > 0 &&
          product.offer_price < product.price;
        const unitPrice = hasOffer ? product.offer_price! : product.price;

        const existingIndex = get().cart.findIndex((item) =>
          matchesItem(item, product),
        );

        if (existingIndex !== -1) {
          const existing = get().cart[existingIndex];
          if (existing.amount >= product.stock) {
            return {
              success: false,
              message: "Alcanzaste el stock máximo disponible",
            };
          }

          set((state) => ({
            cart: state.cart.map((item, idx) =>
              idx === existingIndex
                ? {
                    ...item,
                    price: unitPrice,
                    stock: product.stock,
                    amount: item.amount + 1,
                  }
                : item,
            ),
          }));
          return { success: true, message: "Cantidad agregada al carrito" };
        }

        const newItem: CartProduct = {
          ...product,
          price: unitPrice,
          amount: 1,
        };

        set((state) => ({
          cart: [...state.cart, newItem],
        }));
        return { success: true, message: "Producto agregado al carrito" };
      },

      deleteProduct: (id, variantName) => {
        set((state) => ({
          cart: state.cart.filter((item) =>
            variantName
              ? !(item.product_id === id && item.product_name === variantName)
              : item.product_id !== id,
          ),
        }));
      },

      increaseQuantity: (id, variantName) => {
        set((state) => ({
          cart: state.cart.map((item) => {
            const isTarget = variantName
              ? item.product_id === id && item.product_name === variantName
              : item.product_id === id;
            if (!isTarget || item.amount >= item.stock) return item;
            return { ...item, amount: item.amount + 1 };
          }),
        }));
      },

      decreaseQuantity: (id, variantName) => {
        set((state) => ({
          cart: state.cart.map((item) => {
            const isTarget = variantName
              ? item.product_id === id && item.product_name === variantName
              : item.product_id === id;
            if (!isTarget || item.amount <= 1) return item;
            return { ...item, amount: item.amount - 1 };
          }),
        }));
      },

      clearCart: () => set({ cart: [] }),

      getTotal: () =>
        get().cart.reduce((acc, item) => {
          const hasOffer =
            item.offer_price != null &&
            item.offer_price > 0 &&
            item.offer_price < item.price;
          const unitPrice = hasOffer ? item.offer_price! : item.price;
          return acc + unitPrice * item.amount;
        }, 0),
    }),
    { name: "modania-cart" },
  ),
);