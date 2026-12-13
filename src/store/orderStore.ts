import { create } from "zustand";
import type {
  CreateOrderPayload,
  Order,
  OrderStatus,
  OrderSummary,
} from "../types/types";
import { apiFetch, errorMessage } from "../utils/api";

export type Result<T> =
  | { success: true; data: T }
  | { success: false; message: string };

type OrderState = {
  orders: OrderSummary[];
  loading: boolean;
  error: string | null;
  createOrder: (payload: CreateOrderPayload) => Promise<Result<Order>>;
  // Pide a la API la URL de pago de Mercado Pago para una orden
  createPaymentPreference: (orderId: number) => Promise<Result<{ init_point: string }>>;
  // Verifica con la API (que consulta a Mercado Pago) el pago al que volvió el cliente
  confirmPayment: (orderId: number, paymentId: string) => Promise<Result<Order>>;
  fetchAllOrders: () => Promise<void>;
  fetchMyOrders: () => Promise<void>;
  fetchOrder: (id: number) => Promise<Result<Order>>;
  updateOrderStatus: (id: number, status: OrderStatus) => Promise<Result<Order>>;
};

export const useOrderStore = create<OrderState>()((set) => {
  const loadList = async (path: string) => {
    set({ loading: true, error: null });
    try {
      const orders = await apiFetch<OrderSummary[]>(path, { auth: true });
      set({ orders, loading: false });
    } catch (error) {
      set({ error: errorMessage(error), loading: false });
    }
  };

  return {
    orders: [],
    loading: false,
    error: null,

    createOrder: async (payload) => {
      try {
        const order = await apiFetch<Order>("/orders", {
          method: "POST",
          body: payload,
          auth: true,
        });
        return { success: true, data: order };
      } catch (error) {
        return { success: false, message: errorMessage(error) };
      }
    },

    createPaymentPreference: async (orderId) => {
      try {
        const preference = await apiFetch<{ init_point: string }>(
          "/payments/mercadopago/preference",
          { method: "POST", body: { order_id: orderId }, auth: false },
        );
        return { success: true, data: preference };
      } catch (error) {
        return { success: false, message: errorMessage(error) };
      }
    },

    confirmPayment: async (orderId, paymentId) => {
      try {
        const order = await apiFetch<Order>("/payments/mercadopago/confirm", {
          method: "POST",
          body: { order_id: orderId, payment_id: paymentId },
          auth: false,
        });
        return { success: true, data: order };
      } catch (error) {
        return { success: false, message: errorMessage(error) };
      }
    },

    fetchAllOrders: () => loadList("/orders"),
    fetchMyOrders: () => loadList("/orders/me"),

    fetchOrder: async (id) => {
      try {
        const order = await apiFetch<Order>(`/orders/${id}`, { auth: true });
        return { success: true, data: order };
      } catch (error) {
        return { success: false, message: errorMessage(error) };
      }
    },

    updateOrderStatus: async (id, status) => {
      try {
        const updated = await apiFetch<Order>(`/orders/${id}/status`, {
          method: "PATCH",
          body: { status },
          auth: true,
        });
        set((state) => ({
          orders: state.orders.map((o) =>
            o.order_id === id ? { ...o, status: updated.status } : o
          ),
        }));
        return { success: true, data: updated };
      } catch (error) {
        return { success: false, message: errorMessage(error) };
      }
    },
  };
});