import { useEffect, useMemo, useState } from "react";
import { useOrderStore } from "../../store/orderStore";
import { Loading } from "../../components/Loading";
import { OrderStatusBadge } from "../../components/OrderStatusBadge";
import { OrderDetailModal } from "../../components/modals/OrderDetailModal";
import { formatCLP, formatDate } from "../../utils/format";
import type { OrderStatus } from "../../types/types";

export const AdminOrders = () => {
  const { orders, loading, error, fetchAllOrders } = useOrderStore();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<"ALL" | OrderStatus>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAllOrders();
  }, [fetchAllOrders]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (status === "ALL" || o.status === status) &&
        (term === "" ||
          String(o.order_id).includes(term) ||
          o.customer_name.toLowerCase().includes(term) ||
          o.customer_email.toLowerCase().includes(term) ||
          (o.address && o.address.toLowerCase().includes(term)) ||
          (o.region && o.region.toLowerCase().includes(term)) ||
          (o.commune && o.commune.toLowerCase().includes(term))),
    );
  }, [orders, status, search]);

  const paidOrders = useMemo(
    () => filtered.filter((o) => o.status === "PAID"),
    [filtered],
  );

  const sold = paidOrders.reduce((acc, o) => acc + o.total, 0);
  const avgTicket = paidOrders.length > 0 ? sold / paidOrders.length : 0;

  if (loading) return <Loading />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="mb-1 font-serif-baby text-3xl font-bold text-taupe-dark">
          Órdenes y Despachos
        </h1>
        <p className="text-sm text-taupe-baby/75">
          Revisa boletas, pagos confirmados por Mercado Pago y datos de despacho
        </p>
      </div>

      {error ? (
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => fetchAllOrders()}
            className="mt-4 cursor-pointer rounded-full bg-taupe-baby px-6 py-2.5 text-xs font-bold uppercase tracking-wide text-crema transition-colors hover:bg-taupe-dark"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          {/* KPIs rápidos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="rounded-2xl border border-pink-baby/25 bg-white p-4 shadow-2xs">
              <p className="text-xs font-bold uppercase tracking-wider text-taupe-baby/65">
                Ventas cobradas (filtro)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-taupe-dark price-tabular">
                {formatCLP(sold)}
              </p>
            </div>

            <div className="rounded-2xl border border-pink-baby/25 bg-white p-4 shadow-2xs">
              <p className="text-xs font-bold uppercase tracking-wider text-taupe-baby/65">
                Pedidos pagados listos para despacho
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700 price-tabular">
                {paidOrders.length}{" "}
                <span className="text-xs font-semibold text-taupe-baby/70">
                  pagado(s)
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-pink-baby/25 bg-white p-4 shadow-2xs">
              <p className="text-xs font-bold uppercase tracking-wider text-taupe-baby/65">
                Ticket promedio
              </p>
              <p className="mt-1 text-2xl font-extrabold text-taupe-dark price-tabular">
                {formatCLP(avgTicket)}
              </p>
            </div>
          </div>

          {/* Filtros y búsqueda */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="relative w-full md:w-96">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por #orden, cliente, región o comuna..."
                className="w-full rounded-full border border-pink-baby/35 bg-white pl-5 pr-10 py-2.5 text-sm text-taupe-dark outline-none transition-all focus:border-taupe-baby shadow-2xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-taupe-baby/50 hover:text-taupe-dark font-bold cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  ×
                </button>
              )}
            </div>

            {/* Pills de estado */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-full border border-pink-baby/30 shadow-2xs">
              {(
                [
                  { key: "ALL", label: "Todas" },
                  { key: "PENDING", label: "Pendientes" },
                  { key: "PAID", label: "Pagadas" },
                  { key: "FAILED", label: "Fallidas" },
                  { key: "CANCELLED", label: "Anuladas" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatus(tab.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    status === tab.key
                      ? "bg-taupe-baby text-crema"
                      : "text-taupe-baby hover:bg-crema"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <p className="ml-auto text-xs font-semibold text-taupe-baby/75 price-tabular">
              Mostrando {filtered.length} de {orders.length} orden(es)
            </p>
          </div>

          {/* Tabla */}
          <div className="overflow-x-auto rounded-3xl border border-pink-baby/25 bg-white shadow-xs">
            <table className="w-full text-sm">
              <thead className="bg-taupe-baby text-xs uppercase tracking-wider text-crema">
                <tr>
                  <th className="px-5 py-4 text-left">Orden</th>
                  <th className="px-5 py-4 text-left">Fecha</th>
                  <th className="px-5 py-4 text-left">Cliente</th>
                  <th className="px-5 py-4 text-left">Destino</th>
                  <th className="px-5 py-4 text-left">Total</th>
                  <th className="px-5 py-4 text-left">Estado</th>
                  <th className="px-5 py-4 text-right">Ficha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-taupe-baby/10">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-taupe-baby/65"
                    >
                      No hay órdenes que coincidan con tu búsqueda
                    </td>
                  </tr>
                ) : (
                  filtered.map((o) => (
                    <tr
                      key={o.order_id}
                      onClick={() => setSelectedId(o.order_id)}
                      className="transition-colors hover:bg-crema/70 cursor-pointer"
                    >
                      <td className="px-5 py-4 font-bold text-taupe-dark price-tabular">
                        #{o.order_id}
                      </td>
                      <td className="px-5 py-4 text-taupe-baby/75 whitespace-nowrap price-tabular">
                        {formatDate(o.created_at)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-taupe-dark">
                          {o.customer_name}
                        </p>
                        <p className="text-xs text-taupe-baby/65">
                          {o.address || o.customer_email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-taupe-dark">
                          {o.region || "—"}
                        </p>
                        <p className="text-xs text-taupe-baby/70 line-clamp-1">
                          {o.commune || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-extrabold text-taupe-dark whitespace-nowrap price-tabular">
                        {formatCLP(o.total)}
                      </td>
                      <td className="px-5 py-4">
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(o.order_id);
                          }}
                          className="cursor-pointer px-3.5 py-1.5 rounded-full bg-pink-hover/25 hover:bg-taupe-baby text-taupe-dark hover:text-crema text-xs font-bold uppercase transition-colors"
                        >
                          Ver ficha
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <OrderDetailModal
        orderId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
};