import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartProduct, Product } from "../types/types";
import type { AuhtResponse } from "./authStore";

type CartItemInput = Product & {
  selected_size?: string;
  product_size_id?: number;
};

type CartState = {
  cart: CartProduct[];
  addProduct: (product: CartItemInput) => AuhtResponse;
  deleteProduct: (id: Product["product_id"], productName?: string) => void;
  increaseQuantity: (id: Product["product_id"], productName?: string) => void;
  decreaseQuantity: (id: Product["product_id"], productName?: string) => void;
  clearCart: () => void;
  getTotal: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],

      addProduct: (product) => {
        if (product.stock <= 0) {
          return { success: false, message: "Talla sin stock disponible" };
        }

        const productExist = get().cart.find(
          (p) =>
            p.product_id === product.product_id &&
            p.product_name === product.product_name
        );

        const currentAmountForSize = productExist ? productExist.amount : 0;

        if (currentAmountForSize >= product.stock) {
          return {
            success: false,
            message: "Alcanzaste el stock máximo de esta talla",
          };
        }

        if (productExist) {
          set((state) => ({
            cart: state.cart.map((p) =>
              p.product_id === product.product_id &&
              p.product_name === product.product_name
                ? {
                    ...p,
                    stock: product.stock,
                    product_size_id:
                      product.product_size_id ?? p.product_size_id,
                    selected_size: product.selected_size ?? p.selected_size,
                    amount: p.amount + 1,
                  }
                : p
            ),
          }));
          return { success: true, message: "Cantidad agregada al carrito" };
        }

        set((state) => ({
          cart: [...state.cart, { ...product, amount: 1 }],
        }));
        return { success: true, message: "Producto agregado al carrito" };
      },

      deleteProduct: (id, productName) => {
        set((state) => ({
          cart: state.cart.filter(
            (p) =>
              !(
                p.product_id === id &&
                (!productName || p.product_name === productName)
              )
          ),
        }));
      },

      increaseQuantity: (id, productName) => {
        set((state) => ({
          cart: state.cart.map((p) =>
            p.product_id === id &&
            (!productName || p.product_name === productName) &&
            p.amount < p.stock
              ? { ...p, amount: p.amount + 1 }
              : p
          ),
        }));
      },

      decreaseQuantity: (id, productName) => {
        set((state) => ({
          cart: state.cart.map((p) =>
            p.product_id === id &&
            (!productName || p.product_name === productName) &&
            p.amount > 1
              ? { ...p, amount: p.amount - 1 }
              : p
          ),
        }));
      },

      clearCart: () => set({ cart: [] }),
      getTotal: () => get().cart.reduce((acc, p) => acc + p.price * p.amount, 0),
    }),
    { name: "floreria-cart" }
  )
);