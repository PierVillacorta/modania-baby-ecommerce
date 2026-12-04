import { useLocation, Link, useNavigate } from "react-router-dom";
import type { Order } from "../../types/types";
import { formatCLP } from "../../utils/format";

export const PaymentError = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const order = (state as { order?: Order } | null)?.order;

  const retry = () => {
    navigate("/checkout", {
      state: order
        ? {
            form: {
              full_name: order.customer_name,
              email: order.customer_email,
              address: order.address,
              region: order.region,
              commune: order.commune,
              notes: order.notes ?? "",
            },
          }
        : undefined,
    });
  };

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 py-12 flex items-center justify-center">
      <div className="mx-auto max-w-xl w-full bg-white rounded-3xl border border-pink-baby/25 p-8 md:p-10 shadow-xs text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl mb-4">
          ❌
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
          Transacción rechazada
        </p>
        <h1 className="mt-2 font-serif-baby text-3xl font-bold text-taupe-dark">
          No se pudo realizar el pago{order ? ` #${order.order_id}` : ""}
        </h1>
        <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-red-400" />
        <p className="mt-4 text-sm text-taupe-baby/85 leading-relaxed">
          Hubo un problema al procesar tu pago. No se realizó ningún cobro y
          tus prendas siguen guardadas en el carrito.
        </p>
        {order && (
          <p className="mt-3 text-sm text-taupe-baby/80">
            Monto del intento:{" "}
            <span className="font-extrabold text-taupe-dark">
              {formatCLP(order.total)}
            </span>
          </p>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button
            onClick={retry}
            className="flex-1 rounded-full bg-taupe-baby px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema transition-all duration-300 hover:bg-taupe-dark shadow-xs hover:shadow-md cursor-pointer"
          >
            Volver a intentar
          </button>

          <Link
            to="/"
            className="flex-1 rounded-full border border-taupe-baby/30 px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-taupe-baby transition-all duration-300 hover:bg-crema text-center"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    </section>
  );
};