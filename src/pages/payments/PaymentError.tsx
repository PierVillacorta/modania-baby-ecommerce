import { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import type { Order } from "../../types/types";
import { useOrderStore } from "../../store/orderStore";
import { formatCLP } from "../../utils/format";

type PaymentErrorState = {
  order?: Order;
  errorMessage?: string;
} | null;

export const PaymentError = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const typedState = state as PaymentErrorState;
  const order = typedState?.order;

  const { createPaymentPreference } = useOrderStore();
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(
    typedState?.errorMessage ?? null,
  );

  const retry = async () => {
    if (retrying) return;
    if (!order) {
      navigate("/checkout");
      return;
    }

    setRetrying(true);
    setRetryError(null);

    try {
      const preference = await createPaymentPreference(order.order_id);
      if (!preference.success) {
        setRetrying(false);
        setRetryError(preference.message);
        return;
      }
      window.location.assign(preference.data.init_point);
    } catch {
      setRetrying(false);
      setRetryError("No se pudo generar el enlace de pago nuevamente.");
    }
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
          Mercado Pago no pudo procesar tu pago. No se realizó ningún cobro y
          tus prendas siguen guardadas en el carrito.
        </p>
        {order && (
          <p className="mt-3 text-sm text-taupe-baby/80">
            Monto del intento:{" "}
            <span className="font-extrabold text-taupe-dark price-tabular">
              {formatCLP(order.total)}
            </span>
          </p>
        )}

        {retryError && (
          <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 py-2.5 px-3 rounded-xl border border-red-200">
            {retryError}
          </p>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={retry}
            disabled={retrying}
            className="flex-1 rounded-full bg-taupe-baby px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema transition-all duration-300 hover:bg-taupe-dark shadow-xs hover:shadow-md cursor-pointer disabled:opacity-50"
          >
            {retrying ? "Redirigiendo..." : "Volver a intentar"}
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