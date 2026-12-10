import { useEffect, useState } from "react";
import { useOrderStore } from "../../store/orderStore";
import { OrderStatusBadge } from "../OrderStatusBadge";
import { formatCLP, formatDate } from "../../utils/format";
import { useAuthStore } from "../../store/authStore";
import { useProductStore } from "../../store/productStore";
import type { Order, OrderStatus } from "../../types/types";

const EMBALAJE_SHALOM = 3;

type OrderProps = {
  orderId: number | null;
  onClose: () => void;
};

export const OrderDetailModal = ({ orderId, onClose }: OrderProps) => {
  const { fetchOrder, updateOrderStatus } = useOrderStore();
  const { user } = useAuthStore();
  const { fetchProducts } = useProductStore();

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const isStaff = user?.role === "ADMIN" || user?.role === "SELLER";

  useEffect(() => {
    if (orderId === null) return;

    let cancelled = false;
    setOrder(null);
    setError(null);
    setStatusError(null);
    setCopied(false);

    fetchOrder(orderId).then((result) => {
      if (cancelled) return;
      if (result.success) setOrder(result.data);
      else setError(result.message);
    });

    return () => {
      cancelled = true;
    };
  }, [orderId, fetchOrder]);

  useEffect(() => {
    if (orderId === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [orderId, onClose]);

  if (orderId === null) return null;

  const handleCopyShalom = () => {
    if (!order) return;
    const ficha = [
      `📦 ENVÍO SHALOM - MODANIA BABY (Orden #${order.order_id})`,
      `• Destinatario: ${order.customer_name}`,
      `• Documento / Celular: ${order.address}`,
      `• Provincia: ${order.region}`,
      `• ${order.commune}`,
      order.notes ? `• Notas: ${order.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    navigator.clipboard.writeText(ficha);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (!order || updatingStatus) return;
    setUpdatingStatus(true);
    setStatusError(null);

    const res = await updateOrderStatus(order.order_id, newStatus);
    setUpdatingStatus(false);

    if (!res.success) {
      setStatusError(res.message);
      return;
    }

    setOrder(res.data);
    fetchProducts();
  };

  return (
    <div className="modal modal-open" onClick={onClose}>
      <div
        className="modal-box bg-white text-taupe-baby max-w-2xl rounded-3xl border border-pink-baby/25 p-6 md:p-8 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 mb-1">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-baby">
              Comprobante de pedido
            </span>
            <h3 className="font-serif-baby font-bold text-2xl text-taupe-dark">
              Orden #{orderId}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {order && <OrderStatusBadge status={order.status} />}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="h-8 w-8 rounded-full bg-crema text-taupe-baby hover:bg-pink-hover/30 hover:text-taupe-dark flex items-center justify-center font-bold cursor-pointer transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-red-600 text-sm font-semibold">
            {error}
          </p>
        )}

        {!order && !error && (
          <div className="py-10 text-center text-taupe-baby/65 text-sm animate-pulse">
            Cargando detalle de la boleta...
          </div>
        )}

        {order && (
          <>
            <p className="text-xs text-taupe-baby/65 mb-5">
              Registrada el {formatDate(order.created_at)}
            </p>

            {/* Ficha Shalom */}
            <div className="mb-6 bg-crema/70 p-4 md:p-5 rounded-2xl border border-pink-baby/25">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-pink-baby/15">
                <span className="text-xs font-extrabold uppercase tracking-wider text-taupe-dark flex items-center gap-1.5">
                  🚚 Datos de despacho Shalom
                </span>
                <button
                  type="button"
                  onClick={handleCopyShalom}
                  className="px-3 py-1 rounded-full bg-white border border-pink-baby/35 text-[11px] font-bold text-taupe-dark hover:bg-pink-hover/25 transition-colors cursor-pointer"
                >
                  {copied ? "✓ Ficha copiada" : "📋 Copiar datos Shalom"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-y-2 gap-x-4 text-sm">
                <span className="text-taupe-baby/70">Destinatario</span>
                <span className="font-bold text-taupe-dark">
                  {order.customer_name}
                </span>

                <span className="text-taupe-baby/70">Correo</span>
                <span className="font-bold text-taupe-dark break-all">
                  {order.customer_email}
                </span>

                <span className="text-taupe-baby/70">DNI / Celular</span>
                <span className="font-bold text-taupe-dark">
                  {order.address}
                </span>

                <span className="text-taupe-baby/70">Provincia</span>
                <span className="font-bold text-taupe-dark">
                  {order.region}
                </span>

                <span className="text-taupe-baby/70">Destino Shalom</span>
                <span className="font-bold text-taupe-dark">
                  {order.commune}
                </span>

                {order.notes && (
                  <>
                    <span className="text-taupe-baby/70">Indicaciones</span>
                    <span className="font-semibold text-taupe-dark">
                      {order.notes}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Tabla de prendas */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-wider text-taupe-baby/65 border-b border-taupe-baby/15">
                  <tr>
                    <th className="py-2 text-left">Prenda</th>
                    <th className="py-2 text-right">Cant.</th>
                    <th className="py-2 text-right">Precio</th>
                    <th className="py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-taupe-baby/10">
                  {order.items.map((item) => (
                    <tr key={item.product_id}>
                      <td className="py-2.5 font-medium text-taupe-dark">
                        {item.product_name}
                      </td>
                      <td className="py-2.5 text-right">{item.quantity}</td>
                      <td className="py-2.5 text-right">
                        {formatCLP(item.unit_price)}
                      </td>
                      <td className="py-2.5 text-right font-bold text-taupe-dark">
                        {formatCLP(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-pink-hover/10 text-pink-baby font-semibold">
                    <td colSpan={3} className="py-2.5">
                      Embalaje seguro Shalom
                    </td>
                    <td className="py-2.5 text-right font-bold">
                      {formatCLP(EMBALAJE_SHALOM)}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-taupe-baby/15">
                    <td
                      colSpan={3}
                      className="pt-3 text-right font-bold uppercase text-xs tracking-wider text-taupe-dark"
                    >
                      Total
                    </td>
                    <td className="pt-3 text-right text-xl font-extrabold text-taupe-dark">
                      {formatCLP(order.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}

        {statusError && (
          <p className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-red-600 text-xs font-semibold">
            {statusError}
          </p>
        )}

        <div className="modal-action mt-6 flex flex-wrap items-center justify-between gap-3">
          {order && isStaff && (
            <div className="flex flex-wrap items-center gap-2">
              {order.status !== "PAID" && (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("PAID")}
                  className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wide cursor-pointer transition-colors disabled:opacity-50"
                >
                  {updatingStatus
                    ? "Actualizando..."
                    : "✅ Confirmar Pago (Descontar Stock)"}
                </button>
              )}

              {order.status !== "CANCELLED" && (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("CANCELLED")}
                  className="px-4 py-2.5 rounded-full border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors disabled:opacity-50"
                >
                  {order.status === "PAID"
                    ? "Anular y Devolver Stock"
                    : "Anular Pedido"}
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            className="ml-auto px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide cursor-pointer transition-colors"
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};