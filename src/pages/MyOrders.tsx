import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useOrderStore } from "../store/orderStore";
import { Loading } from "../components/Loading";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { OrderDetailModal } from "../components/modals/OrderDetailModal";
import { formatCLP, formatDate } from "../utils/format";

export const MyOrders = () => {
  const { user } = useAuthStore();
  const { orders, loading, error, fetchMyOrders } = useOrderStore();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (user) fetchMyOrders();
  }, [user, fetchMyOrders]);

  if (!user) return <Navigate to="/login" replace />;
  if (loading) return <Loading />;
  if (error)
    return (
      <p className="mt-32 text-center text-red-600 font-semibold">{error}</p>
    );

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 lg:px-8 py-10 text-taupe-baby">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Historial de pedidos
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Mis Compras
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </header>

        {orders.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center bg-white/70 rounded-3xl border border-pink-baby/25 p-10 text-center">
            <p className="font-serif-baby text-2xl font-bold text-taupe-dark">
              Aún no tienes compras registradas
            </p>
            <p className="mt-2 text-sm text-taupe-baby/80">
              Cuando realices tu primer pedido aparecerá aquí con su detalle.
            </p>
            <Link
              to="/categories"
              className="mt-6 px-6 py-3 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase tracking-wide hover:bg-taupe-dark transition-colors shadow-xs"
            >
              Ir a la tienda
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-pink-baby/25 bg-white shadow-xs">
            <table className="w-full text-sm">
              <thead className="bg-taupe-baby text-xs uppercase tracking-wider text-crema">
                <tr>
                  <th className="px-6 py-4 text-left">Orden</th>
                  <th className="px-6 py-4 text-left">Fecha</th>
                  <th className="px-6 py-4 text-left">Total</th>
                  <th className="px-6 py-4 text-left">Estado</th>
                  <th className="px-6 py-4 text-left">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-taupe-baby/10">
                {orders.map((o) => (
                  <tr
                    key={o.order_id}
                    className="transition-colors hover:bg-crema/60"
                  >
                    <td className="px-6 py-4 font-bold text-taupe-dark">
                      #{o.order_id}
                    </td>
                    <td className="px-6 py-4 text-taupe-baby/75">
                      {formatDate(o.created_at)}
                    </td>
                    <td className="px-6 py-4 font-bold text-taupe-dark">
                      {formatCLP(o.total)}
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedId(o.order_id)}
                        className="cursor-pointer text-xs font-bold uppercase text-pink-baby hover:text-taupe-dark transition-colors"
                      >
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <OrderDetailModal
        orderId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </section>
  );
};