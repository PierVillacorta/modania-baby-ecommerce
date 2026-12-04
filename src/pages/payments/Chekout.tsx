import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { useOrderStore } from "../../store/orderStore";
import { useProductStore } from "../../store/productStore";
import { formatCLP } from "../../utils/format";

const EMBALAJE_SHALOM = 3;

const PROVINCIAS_PERU = [
  "Lima",
  "Arequipa",
  "La Libertad (Trujillo)",
  "Piura",
  "Lambayeque (Chiclayo)",
  "Cusco",
  "Junín (Huancayo)",
  "Áncash (Chimbote / Huaraz)",
  "Ica",
  "Cajamarca",
  "Loreto (Iquitos)",
  "San Martín (Tarapoto)",
  "Tacna",
  "Puno (Juliaca)",
  "Ucayali (Pucallpa)",
  "Ayacucho",
  "Huánuco",
  "Moquegua",
  "Tumbes",
  "Apurímac",
  "Amazonas",
  "Huancavelica",
  "Pasco",
  "Madre de Dios",
  "Callao",
];

type ShalomCheckoutForm = {
  full_name: string;
  email: string;
  dni: string;
  provincia: string;
  agencia_shalom: string;
  celular: string;
  notes: string;
};

export const Checkout = () => {
  const { cart, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { fetchProducts } = useProductStore();
  const { createOrder } = useOrderStore();
  const navigate = useNavigate();
  const location = useLocation();

  const saved = (location.state as { form?: ShalomCheckoutForm } | null)?.form;

  const [form, setForm] = useState<ShalomCheckoutForm>(
    saved ?? {
      full_name: user?.full_name ?? "",
      email: user?.email ?? "",
      dni: "",
      provincia: user?.region ?? "Lima",
      agencia_shalom: user?.commune ?? "",
      celular: "",
      notes: "",
    }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const subtotal = getTotal();
  const totalFinal = subtotal + EMBALAJE_SHALOM;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    // Solo permite números en DNI y Celular
    if (name === "dni" || name === "celular") {
      const onlyNums = value.replace(/\D/g, "");
      setForm((prev) => ({ ...prev, [name]: onlyNums }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.full_name.trim())
      newErrors.full_name = "El nombre completo es obligatorio";
    if (!form.email.trim())
      newErrors.email = "El correo electrónico es obligatorio";
    if (!/^\d{8}$/.test(form.dni))
      newErrors.dni = "Ingresa un DNI válido de 8 dígitos";
    if (!form.provincia.trim())
      newErrors.provincia = "Selecciona o escribe tu provincia";
    if (!form.agencia_shalom.trim())
      newErrors.agencia_shalom = "Indica la agencia Shalom de destino";
    if (!/^\d{9}$/.test(form.celular))
      newErrors.celular = "Ingresa un celular válido de 9 dígitos";
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    // Mapeamos los datos Shalom Perú a los campos de la tabla orders en PostgreSQL
    const datosShalom = `SHALOM | DNI: ${form.dni} | Cel: ${form.celular}`;
    const notasCompletas = [
      `Incluye embalaje Shalom (S/ ${EMBALAJE_SHALOM.toFixed(2)})`,
      form.notes.trim(),
    ]
      .filter(Boolean)
      .join(" · ");

    const result = await createOrder({
      customer_name: form.full_name.trim(),
      customer_email: form.email.trim(),
      address: datosShalom,
      region: form.provincia.trim(),
      commune: `Agencia Shalom: ${form.agencia_shalom.trim()}`,
      notes: notasCompletas,
      items: cart.map((p) => ({
        product_id: p.product_id,
        quantity: p.amount,
      })),
    });

    setSubmitting(false);

    if (!result.success) {
      setSubmitError(result.message);
      return;
    }

    if (result.data.status === "PAID") {
      clearCart();
      fetchProducts();
      navigate("/payment-success", { state: { order: result.data } });
    } else {
      navigate("/payment-error", { state: { order: result.data } });
    }
  };

  // Genera un mensaje prearmado para enviar la ficha por WhatsApp al 920-383-146
  const buildWhatsAppLink = () => {
    const itemsText = cart
      .map(
        (p) =>
          `• ${p.product_name} x${p.amount} (${formatCLP(p.price * p.amount)})`
      )
      .join("\n");
    const msg = `Hola *Modania Baby*! Quiero confirmar mi pedido con envío por *SHALOM*:\n\n*Datos para envíos:*\n• Nombre: ${form.full_name || "-"}\n• DNI: ${form.dni || "-"}\n• Provincia: ${form.provincia || "-"}\n• Agencia Shalom: ${form.agencia_shalom || "-"}\n• Celular: ${form.celular || "-"}\n\n*Pedido:*\n${itemsText}\n• Embalaje Shalom: S/ 3.00\n*Total: ${formatCLP(totalFinal)}*`;
    return `https://wa.me/51920383146?text=${encodeURIComponent(msg)}`;
  };

  if (!user) return <Navigate to="/login" replace />;

  if (cart.length === 0) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center bg-crema text-taupe-baby">
        <p className="font-serif-baby text-2xl font-bold text-taupe-dark">
          Tu carrito está vacío
        </p>
        <Link
          to="/categories"
          className="mt-6 px-6 py-3 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase hover:bg-taupe-dark transition-colors"
        >
          Volver a la tienda
        </Link>
      </section>
    );
  }

  const inputClass =
    "w-full rounded-full border border-pink-baby/40 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-pink-baby focus:bg-white transition-all duration-300";

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-5xl">
        {/* Título y Banner Shalom Perú */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-hover/30 border border-pink-baby/40 text-xs font-extrabold uppercase tracking-wider text-taupe-dark">
            🚚 Envíos a todo el Perú por SHALOM
          </span>
          <h1 className="mt-3 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Datos para Envíos
          </h1>
          <p className="mt-1.5 text-xs md:text-sm text-taupe-baby/80">
            Completa tu ficha de despacho Shalom · Atención directa al{" "}
            <strong className="text-taupe-dark">920-383-146</strong>
          </p>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-8">
          {/* Formulario */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Ficha Shalom estilo Modania Baby */}
            <div className="rounded-3xl border-2 border-pink-baby/40 bg-white p-6 md:p-8 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-pink-baby/20 pb-4 mb-6">
                <div>
                  <h2 className="font-serif-baby text-xl font-bold text-taupe-dark">
                    Ficha de Envío Shalom
                  </h2>
                  <p className="text-xs text-taupe-baby/75">
                    Datos requeridos por la agencia para el recojo de tu paquete
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-black tracking-wider uppercase shadow-2xs">
                  SHALOM
                </span>
              </div>

              <div className="flex flex-col gap-4">
                {/* 1. Nombre */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                    👤 Nombre completo *
                  </label>
                  <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Nombres y apellidos de quien recoge"
                    className={inputClass}
                  />
                  {errors.full_name && (
                    <p className="text-red-600 text-xs font-semibold mt-1">
                      {errors.full_name}
                    </p>
                  )}
                </div>

                {/* 2. DNI y Celular */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      🪪 DNI *
                    </label>
                    <input
                      name="dni"
                      inputMode="numeric"
                      maxLength={8}
                      value={form.dni}
                      onChange={handleChange}
                      placeholder="Ej: 71234567"
                      className={inputClass}
                    />
                    {errors.dni && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.dni}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      📱 Celular *
                    </label>
                    <input
                      name="celular"
                      inputMode="numeric"
                      maxLength={9}
                      value={form.celular}
                      onChange={handleChange}
                      placeholder="Ej: 920383146"
                      className={inputClass}
                    />
                    {errors.celular && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.celular}
                      </p>
                    )}
                  </div>
                </div>

                {/* 3. Provincia y Agencia Shalom */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      📍 Provincia / Departamento *
                    </label>
                    <select
                      name="provincia"
                      value={form.provincia}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {PROVINCIAS_PERU.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                    {errors.provincia && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.provincia}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      🚚 Agencia Shalom *
                    </label>
                    <input
                      name="agencia_shalom"
                      value={form.agencia_shalom}
                      onChange={handleChange}
                      placeholder="Ej: Sede Los Olivos / Sede Arequipa Centro"
                      className={inputClass}
                    />
                    {errors.agencia_shalom && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.agencia_shalom}
                      </p>
                    )}
                  </div>
                </div>

                {/* Correo para boleta */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                    ✉️ Correo para comprobante *
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="tu@gmail.com"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="text-red-600 text-xs font-semibold mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Notas */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                    Indicaciones adicionales (opcional)
                  </label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Ej: Referencia de agencia, regalo con dedicatoria, etc."
                    className="w-full rounded-2xl border border-pink-baby/40 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-pink-baby focus:bg-white transition-all duration-300 resize-none"
                  />
                </div>
              </div>
            </div>

            {submitError && (
              <p className="text-center text-xs font-bold text-red-600 bg-red-50 py-2.5 px-4 rounded-xl border border-red-200">
                {submitError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-full bg-taupe-baby px-6 py-4 text-xs md:text-sm font-bold uppercase tracking-wide text-crema transition-all duration-300 hover:bg-taupe-dark shadow-xs hover:shadow-md active:scale-98 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Registrando pedido..."
                  : `Confirmar y Pagar ${formatCLP(totalFinal)}`}
              </button>

              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white px-5 py-4 text-xs font-bold uppercase tracking-wide text-center transition-all duration-300 flex items-center justify-center gap-2"
              >
                <span>📲 Enviar ficha por WhatsApp</span>
              </a>
            </div>
          </form>

          {/* Resumen lateral */}
          <aside className="h-fit rounded-3xl border border-pink-baby/25 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-4">
              Resumen de Pedido
            </h2>

            <ul className="flex flex-col gap-2.5 text-xs mb-4 max-h-48 overflow-y-auto pr-1">
              {cart.map((p) => (
                <li
                  key={p.product_id}
                  className="flex justify-between gap-2 border-b border-taupe-baby/10 pb-2"
                >
                  <span className="text-taupe-baby/90">
                    {p.product_name}{" "}
                    <strong className="text-taupe-dark">×{p.amount}</strong>
                  </span>
                  <span className="font-bold text-taupe-dark shrink-0">
                    {formatCLP(p.price * p.amount)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal prendas</span>
                <span className="font-bold text-taupe-dark">
                  {formatCLP(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-pink-baby font-semibold">
                <span>Embalaje Shalom</span>
                <span>+ {formatCLP(EMBALAJE_SHALOM)}</span>
              </div>
            </div>

            <div className="h-px bg-taupe-baby/15 my-4" />

            <div className="flex justify-between items-baseline font-extrabold text-taupe-dark">
              <span>Total a pagar</span>
              <span className="text-2xl">{formatCLP(totalFinal)}</span>
            </div>

            <div className="mt-5 rounded-2xl bg-crema p-3.5 border border-pink-baby/25 text-xs space-y-1">
              <p className="font-bold text-taupe-dark">
                💖 ¡Gracias por tu confianza!
              </p>
              <p className="text-taupe-baby/80">
                Envíos seguros a nivel nacional por agencia Shalom. Consultas al{" "}
                <strong>920-383-146</strong>.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};