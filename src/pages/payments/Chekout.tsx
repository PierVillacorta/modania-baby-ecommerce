import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { useOrderStore } from "../../store/orderStore";
import { formatCLP } from "../../utils/format";

const EMBALAJE_SHALOM = 3;
const WHATSAPP_NUMBER = "51920383146";
const COOLDOWN_SECONDS = 60;
const COOLDOWN_STORAGE_KEY = "modania_checkout_cooldown_until";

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

type CreatedOrderSummary = {
  orderId: number;
  whatsappUrl: string;
  total: number;
  customerName: string;
};

export const Checkout = () => {
  const { cart, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { createOrder } = useOrderStore();

  const [form, setForm] = useState<ShalomCheckoutForm>({
    full_name: user?.full_name ?? "",
    email: user?.email ?? "",
    dni: "",
    provincia: user?.region ?? "Lima",
    agencia_shalom: user?.commune ?? "",
    celular: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cooldownLeft, setCooldownLeft] = useState<number>(0);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(
    null
  );

  useEffect(() => {
    const updateRemaining = () => {
      const until = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || 0);
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setCooldownLeft(remaining);
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, []);

  const subtotal = getTotal();
  const totalFinal = subtotal + EMBALAJE_SHALOM;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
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
    if (!form.full_name.trim()) {
      newErrors.full_name = "El nombre completo es obligatorio";
    }
    if (!/^\d{8}$/.test(form.dni)) {
      newErrors.dni = "El DNI debe tener exactamente 8 dígitos numéricos";
    }
    if (!/^9\d{8}$/.test(form.celular)) {
      newErrors.celular =
        "El celular debe tener 9 dígitos y empezar con 9 (ej. 920383146)";
    }
    if (!form.provincia.trim()) {
      newErrors.provincia = "Selecciona tu provincia o departamento";
    }
    if (!form.agencia_shalom.trim()) {
      newErrors.agencia_shalom =
        "La agencia Shalom de destino es obligatoria para despachar";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      newErrors.email = "Ingresa un correo válido o déjalo en blanco";
    }
    return newErrors;
  };

  const buildWhatsAppLink = (orderId: number) => {
    const itemsText = cart
      .map(
        (p) =>
          `• ${p.product_name} x${p.amount} — ${formatCLP(p.price * p.amount)}`
      )
      .join("\n");

    const lines = [
      `Hola *Modania Baby*! 🎀 Acabo de registrar mi pedido *#${orderId}* en la web y quiero coordinar mi pago por *Yape / Plin* y envío por *SHALOM*:`,
      ``,
      `*📋 DATOS PARA ENVÍO SHALOM:*`,
      `• *Nombre:* ${form.full_name.trim()}`,
      `• *DNI:* ${form.dni}`,
      `• *Celular:* ${form.celular}`,
      `• *Provincia:* ${form.provincia.trim()}`,
      `• *Agencia Shalom:* ${form.agencia_shalom.trim()}`,
      form.notes.trim() ? `• *Notas:* ${form.notes.trim()}` : "",
      ``,
      `*🛍️ RESUMEN DEL PEDIDO:*`,
      itemsText,
      `• Embalaje seguro Shalom: ${formatCLP(EMBALAJE_SHALOM)}`,
      `*💰 TOTAL A PAGAR: ${formatCLP(totalFinal)}*`,
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cooldownLeft > 0) return;

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const customerEmail = form.email.trim()
      ? form.email.trim()
      : `invitado.${form.dni}@modaniababy.pe`;

    const datosShalom = `SHALOM | DNI: ${form.dni} | Cel: ${form.celular}`;
    const notasCompletas = [
      `Pedido web pendiente de Yape/Plin (inc. S/ ${EMBALAJE_SHALOM.toFixed(
        2
      )} embalaje)`,
      form.notes.trim(),
    ]
      .filter(Boolean)
      .join(" · ");

    const result = await createOrder({
      customer_name: form.full_name.trim(),
      customer_email: customerEmail,
      address: datosShalom,
      region: form.provincia.trim(),
      commune: `Agencia Shalom: ${form.agencia_shalom.trim()}`,
      notes: notasCompletas,
      items: cart.map((p) => ({
        product_id: p.product_id,
        product_size_id: p.product_size_id,
        product_name: p.product_name,
        quantity: p.amount,
      })),
    });

    setSubmitting(false);

    if (!result.success) {
      setSubmitError(result.message);
      return;
    }

    const cooldownUntil = Date.now() + COOLDOWN_SECONDS * 1000;
    localStorage.setItem(COOLDOWN_STORAGE_KEY, String(cooldownUntil));
    setCooldownLeft(COOLDOWN_SECONDS);

    const waUrl = buildWhatsAppLink(result.data.order_id);

    setCreatedOrder({
      orderId: result.data.order_id,
      whatsappUrl: waUrl,
      total: totalFinal,
      customerName: form.full_name.trim(),
    });

    clearCart();
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  if (createdOrder) {
    return (
      <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 py-12 flex items-center justify-center">
        <div className="mx-auto max-w-xl w-full rounded-3xl border-2 border-pink-baby/35 bg-white p-8 md:p-10 shadow-sm text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl mb-4">
            📲
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby price-tabular">
            Pedido #{createdOrder.orderId} registrado
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl font-bold text-taupe-dark">
            ¡Ficha lista para WhatsApp!
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />

          <p className="mt-4 text-sm text-taupe-baby/85 leading-relaxed">
            Hola{" "}
            <strong className="text-taupe-dark">
              {createdOrder.customerName}
            </strong>
            , hemos guardado tu pedido por{" "}
            <strong className="text-taupe-dark price-tabular">
              {formatCLP(createdOrder.total)}
            </strong>{" "}
            en estado <strong>Pendiente</strong>. Envíanos el mensaje por
            WhatsApp para confirmar stock y enviarte nuestro QR de{" "}
            <strong>Yape / Plin</strong>.
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <a
              href={createdOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 text-xs md:text-sm font-extrabold uppercase tracking-wide shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>Abrir WhatsApp y enviar ficha</span>
            </a>

            <Link
              to="/categories"
              className="w-full rounded-full border border-taupe-baby/30 bg-crema/50 hover:bg-crema px-6 py-3.5 text-xs font-bold uppercase tracking-wide text-taupe-dark transition-colors"
            >
              Seguir viendo el catálogo
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="min-h-screen flex flex-col items-center justify-center bg-crema text-taupe-baby px-4">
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
        {/* Cabecera */}
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-hover/30 border border-pink-baby/40 text-xs font-extrabold uppercase tracking-wider text-taupe-dark">
            🚚 Envíos a todo el Perú por SHALOM · Pago vía Yape / Plin
          </span>
          <h1 className="mt-3 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Datos para Envíos
          </h1>
          <p className="mt-1.5 text-xs md:text-sm text-taupe-baby/80">
            No necesitas crear cuenta · Completa tu ficha y coordina directo por
            WhatsApp
          </p>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-8">
          {/* Formulario */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
            <div className="rounded-3xl border-2 border-pink-baby/40 bg-white p-6 md:p-8 shadow-xs">
              <div className="flex items-center justify-between border-b border-pink-baby/20 pb-4 mb-6">
                <div>
                  <h2 className="font-serif-baby text-xl font-bold text-taupe-dark">
                    Ficha de Despacho Shalom
                  </h2>
                  <p className="text-xs text-taupe-baby/75">
                    Verifica que tu DNI y celular sean reales para el recojo en
                    agencia
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-black tracking-wider uppercase shadow-2xs">
                  SHALOM
                </span>
              </div>

              <div className="flex flex-col gap-4">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      🪪 DNI (8 dígitos) *
                    </label>
                    <input
                      name="dni"
                      inputMode="numeric"
                      maxLength={8}
                      value={form.dni}
                      onChange={handleChange}
                      placeholder="Ej: 71234567"
                      className={`${inputClass} price-tabular`}
                    />
                    {errors.dni && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.dni}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                      📱 Celular (9 dígitos) *
                    </label>
                    <input
                      name="celular"
                      inputMode="numeric"
                      maxLength={9}
                      value={form.celular}
                      onChange={handleChange}
                      placeholder="Ej: 920383146"
                      className={`${inputClass} price-tabular`}
                    />
                    {errors.celular && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.celular}
                      </p>
                    )}
                  </div>
                </div>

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
                      placeholder="Ej: Sede Los Olivos / Sede Cusco"
                      className={inputClass}
                    />
                    {errors.agencia_shalom && (
                      <p className="text-red-600 text-xs font-semibold mt-1">
                        {errors.agencia_shalom}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                    ✉️ Correo electrónico (opcional)
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="tu@gmail.com (opcional)"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="text-red-600 text-xs font-semibold mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5">
                    Indicaciones adicionales (opcional)
                  </label>
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Ej: Referencia de agencia, consulta de color o regalo"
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

            <button
              type="submit"
              disabled={submitting || cooldownLeft > 0}
              className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 px-6 py-4 text-xs md:text-sm font-extrabold uppercase tracking-wide text-white transition-all duration-300 shadow-sm hover:shadow-md active:scale-98 cursor-pointer disabled:cursor-not-allowed disabled:bg-taupe-baby/50 flex items-center justify-center gap-2 price-tabular"
            >
              {submitting ? (
                "Generando ficha..."
              ) : cooldownLeft > 0 ? (
                `Espera ${cooldownLeft}s antes de enviar otro pedido`
              ) : (
                <>
                  <span>
                    📲 Enviar ficha por WhatsApp ({formatCLP(totalFinal)})
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Resumen lateral */}
          <aside className="h-fit rounded-3xl border border-pink-baby/25 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-4">
              Resumen de Pedido
            </h2>

            <ul className="flex flex-col gap-2.5 text-xs mb-4 max-h-48 overflow-y-auto pr-1">
              {cart.map((p) => (
                <li
                  key={`${p.product_id}-${p.product_name}`}
                  className="flex justify-between gap-2 border-b border-taupe-baby/10 pb-2"
                >
                  <span className="text-taupe-baby/90 price-tabular">
                    {p.product_name}{" "}
                    <strong className="text-taupe-dark">×{p.amount}</strong>
                  </span>
                  <span className="font-bold text-taupe-dark shrink-0 price-tabular">
                    {formatCLP(p.price * p.amount)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal prendas</span>
                <span className="font-bold text-taupe-dark price-tabular">
                  {formatCLP(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-pink-baby font-semibold">
                <span>Embalaje Shalom</span>
                <span className="price-tabular">
                  + {formatCLP(EMBALAJE_SHALOM)}
                </span>
              </div>
            </div>

            <div className="h-px bg-taupe-baby/15 my-4" />

            <div className="flex justify-between items-baseline font-extrabold text-taupe-dark">
              <span>Total a coordinar</span>
              <span className="text-2xl price-tabular">
                {formatCLP(totalFinal)}
              </span>
            </div>

            <div className="mt-5 rounded-2xl bg-crema p-3.5 border border-pink-baby/25 text-xs space-y-1.5">
              <p className="font-bold text-taupe-dark">
                💜 Pagos seguros por Yape o Plin
              </p>
              <p className="text-taupe-baby/80 leading-relaxed">
                Tu stock se reserva al confirmar tu transferencia por WhatsApp al{" "}
                <strong className="price-tabular">920-383-146</strong>.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};