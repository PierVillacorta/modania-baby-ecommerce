import { useLocation, Link } from "react-router-dom";
import type { Order } from "../../types/types";
import { useAuthStore } from "../../store/authStore";
import { formatCLP, formatDate } from "../../utils/format";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  MERCADOPAGO: "Mercado Pago",
};

export const PaymentSuccess = () => {
  const { state } = useLocation();
  const { user } = useAuthStore();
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

  const registerParams = new URLSearchParams({
    email: order.customer_email,
    name: order.customer_name,
    address: order.address,
    region: order.region,
    commune: order.commune,
  });

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Cabecera */}
        <div className="text-center mb-10">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl mb-4">
            ✅
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Boleta de compra · Modania Baby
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

        {/* Datos de despacho */}
        <div className="rounded-3xl border border-pink-baby/25 bg-white p-6 md:p-8 shadow-xs mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif-baby text-lg font-bold text-taupe-dark">
              Datos de despacho
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
            <span className="text-taupe-baby/65">Boleta N°</span>
            <span className="font-bold text-taupe-dark price-tabular">
              #{order.order_id}
            </span>
            <span className="text-taupe-baby/65">Fecha</span>
            <span className="font-bold text-taupe-dark price-tabular">
              {formatDate(order.created_at)}
            </span>
            <span className="text-taupe-baby/65">Método de pago</span>
            <span className="font-bold text-taupe-dark">
              {PAYMENT_METHOD_LABEL[order.payment_method ?? "MERCADOPAGO"] ??
                order.payment_method}
            </span>
            <span className="text-taupe-baby/65">Nombre</span>
            <span className="font-bold text-taupe-dark">
              {order.customer_name}
            </span>
            <span className="text-taupe-baby/65">Correo</span>
            <span className="font-bold text-taupe-dark">
              {order.customer_email}
            </span>
            <span className="text-taupe-baby/65">Dirección</span>
            <span className="font-bold text-taupe-dark">{order.address}</span>
            <span className="text-taupe-baby/65">Región</span>
            <span className="font-bold text-taupe-dark">{order.region}</span>
            <span className="text-taupe-baby/65">Comuna</span>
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
            {order.items.map((item, index) => (
              <li
                key={`${item.product_id}-${item.product_name}-${index}`}
                className="flex justify-between text-sm border-b border-taupe-baby/10 pb-2"
              >
                <span className="price-tabular">
                  {item.product_name}{" "}
                  <strong className="text-taupe-dark">× {item.quantity}</strong>
                </span>
                <span className="font-bold text-taupe-dark price-tabular">
                  {formatCLP(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>
          <div className="h-px bg-taupe-baby/15 my-4" />
          <div className="flex justify-between items-baseline font-extrabold text-taupe-dark">
            <span>Total pagado</span>
            <span className="text-2xl price-tabular">
              {formatCLP(order.total)}
            </span>
          </div>
        </div>

        {/* Llamado opcional para invitados */}
        {!user && order.customer_email && (
          <div className="rounded-3xl border-2 border-pink-baby/40 bg-white p-6 md:p-7 shadow-xs mb-8 print:hidden">
            <p className="text-xs font-extrabold uppercase tracking-wider text-pink-baby">
              Guarda tu historial en Modania Baby
            </p>
            <h2 className="mt-1 font-serif-baby text-xl font-bold text-taupe-dark">
              ¿Quieres guardar esta compra y tus datos para la próxima vez?
            </h2>
            <p className="mt-2 text-sm text-taupe-baby/80 leading-relaxed">
              Crea tu cuenta usando{" "}
              <strong className="text-taupe-dark">{order.customer_email}</strong>{" "}
              y elige una contraseña. Al iniciar sesión verás esta boleta en{" "}
              <strong className="text-taupe-dark">Mis Compras</strong> y tus
              datos se autocompletarán en futuros pedidos.
            </p>
            <div className="mt-4">
              <Link
                to={`/register?${registerParams.toString()}`}
                className="inline-block rounded-full bg-taupe-baby px-6 py-3 text-xs font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark transition-colors shadow-xs"
              >
                Crear contraseña y cuenta
              </Link>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 text-center rounded-full border border-taupe-baby/30 bg-white px-6 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-taupe-baby transition-all duration-300 hover:bg-pink-hover/20 cursor-pointer"
          >
            Imprimir boleta
          </button>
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