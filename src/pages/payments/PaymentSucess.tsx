import { useLocation, Link } from "react-router-dom";
import type { Order } from "../../types/types";
import { formatCLP } from "../../utils/format";

const EMBALAJE_SHALOM = 3;

export const PaymentSuccess = () => {
  const { state } = useLocation();
  const order = (state as { order?: Order } | null)?.order;

  if (!order) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center bg-crema text-taupe-baby">
        <p className="font-serif-baby text-2xl font-bold text-taupe-dark">
          No hay información de la orden.
        </p>
        <Link
          to="/"
          className="mt-6 px-6 py-3 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase hover:bg-taupe-dark transition-colors"
        >
          Volver a la tienda
        </Link>
      </section>
    );
  }

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Cabecera */}
        <div className="text-center mb-10">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl mb-4">
            ✅
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Confirmación de pedido · Envío Shalom Perú
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            ¡Compra realizada! #{order.order_id}
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
          <p className="mt-4 text-sm text-taupe-baby/80">
            Te enviaremos el comprobante a{" "}
            <strong className="text-taupe-dark">{order.customer_email}</strong>
          </p>
        </div>

        {/* Datos de envío Shalom */}
        <div className="rounded-3xl border border-pink-baby/25 bg-white p-6 md:p-8 shadow-xs mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif-baby text-lg font-bold text-taupe-dark">
              Datos para envío Shalom
            </h2>
            <span className="px-3 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider uppercase">
              SHALOM
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
            <span className="text-taupe-baby/65">Nombre</span>
            <span className="font-bold text-taupe-dark">
              {order.customer_name}
            </span>
            <span className="text-taupe-baby/65">Correo</span>
            <span className="font-bold text-taupe-dark">
              {order.customer_email}
            </span>
            <span className="text-taupe-baby/65">Documento y Celular</span>
            <span className="font-bold text-taupe-dark">{order.address}</span>
            <span className="text-taupe-baby/65">Provincia</span>
            <span className="font-bold text-taupe-dark">{order.region}</span>
            <span className="text-taupe-baby/65">Agencia de destino</span>
            <span className="font-bold text-taupe-dark">{order.commune}</span>
            {order.notes && (
              <>
                <span className="text-taupe-baby/65">Indicaciones</span>
                <span className="font-bold text-taupe-dark">{order.notes}</span>
              </>
            )}
          </div>
        </div>

        {/* Productos */}
        <div className="rounded-3xl border border-pink-baby/25 bg-white p-6 md:p-8 shadow-xs mb-8">
          <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-4">
            Prendas compradas
          </h2>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li
                key={item.product_id}
                className="flex justify-between text-sm border-b border-taupe-baby/10 pb-2"
              >
                <span>
                  {item.product_name}{" "}
                  <strong className="text-taupe-dark">× {item.quantity}</strong>
                </span>
                <span className="font-bold text-taupe-dark">
                  {formatCLP(item.subtotal)}
                </span>
              </li>
            ))}
            <li className="flex justify-between text-sm text-pink-baby font-semibold pt-1">
              <span>Embalaje Shalom</span>
              <span>{formatCLP(EMBALAJE_SHALOM)}</span>
            </li>
          </ul>
          <div className="h-px bg-taupe-baby/15 my-4" />
          <div className="flex justify-between items-baseline font-extrabold text-taupe-dark">
            <span>Total pagado</span>
            <span className="text-2xl">{formatCLP(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/my-orders"
            className="flex-1 text-center rounded-full border border-taupe-baby/30 bg-white px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-taupe-baby transition-all duration-300 hover:bg-pink-hover/20"
          >
            Ver mis compras
          </Link>
          <Link
            to="/"
            className="flex-1 text-center rounded-full bg-taupe-baby px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema transition-all duration-300 hover:bg-taupe-dark shadow-xs hover:shadow-md"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    </section>
  );
};