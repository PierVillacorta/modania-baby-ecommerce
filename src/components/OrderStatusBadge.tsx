import type { OrderStatus } from "../types/types";

const styles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border border-amber-300",
  PAID: "bg-emerald-100 text-emerald-800 border border-emerald-300",
  CANCELLED: "bg-neutral-200 text-neutral-700 border border-neutral-300",
  FAILED: "bg-red-100 text-red-700 border border-red-300",
};

const labels: Record<OrderStatus, string> = {
  PENDING: "Pendiente de pago",
  PAID: "Pagada",
  CANCELLED: "Anulada",
  FAILED: "Pago fallido",
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => (
  <span
    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap ${
      styles[status] ?? "bg-neutral-100 text-neutral-700"
    }`}
  >
    {labels[status] ?? status}
  </span>
);