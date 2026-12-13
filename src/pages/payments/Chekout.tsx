import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import { useAuthStore } from "../../store/authStore";
import { useOrderStore } from "../../store/orderStore";
import { formatCLP } from "../../utils/format";
import { isValidEmail } from "../../utils/Validators";
import { getCommunes, REGIONS } from "../../data/regions";

type CheckoutForm = {
  full_name: string;
  email: string;
  address: string;
  region: string;
  commune: string;
  notes: string;
};

const inputClass =
  "w-full rounded-full border border-pink-baby/40 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-pink-baby focus:bg-white transition-all duration-300";
const labelClass =
  "block text-xs font-extrabold uppercase tracking-wider text-taupe-dark mb-1.5";

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <p className="text-red-600 text-xs font-semibold mt-1">{message}</p>
  ) : null;

const resolveRegion = (region?: string | null) =>
  region && REGIONS.some((r) => r.name === region) ? region : "";

const resolveCommune = (region: string, commune?: string | null) =>
  commune && getCommunes(region).includes(commune) ? commune : "";

export const Checkout = () => {
  const { cart, getTotal } = useCartStore();
  const { user } = useAuthStore();
  const { createOrder, createPaymentPreference } = useOrderStore();

  const initialRegion = resolveRegion(user?.region);
  const initialCommune = resolveCommune(initialRegion, user?.commune);

  const [form, setForm] = useState<CheckoutForm>({
    full_name: user?.full_name ?? "",
    email: user?.email ?? "",
    address: user?.address ?? "",
    region: initialRegion,
    commune: initialCommune,
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => {
      const nextRegion = prev.region || resolveRegion(user.region);
      const nextCommune =
        prev.commune || resolveCommune(nextRegion, user.commune);
      return {
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
        address: prev.address || user.address || "",
        region: nextRegion,
        commune: nextCommune,
      };
    });
  }, [user]);

  const total = getTotal();
  const communes = getCommunes(form.region);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) =>
      name === "region"
        ? { ...prev, region: value, commune: "" }
        : { ...prev, [name]: value }
    );
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.full_name.trim()) {
      newErrors.full_name = "El nombre completo es obligatorio";
    }
    const email = form.email.trim().toLowerCase();
    if (!email) {
      newErrors.email = "El correo es obligatorio";
    } else if (email.length > 100) {
      newErrors.email = "El correo no puede superar los 100 caracteres";
    } else if (!isValidEmail(email)) {
      newErrors.email =
        "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com";
    }
    if (!form.address.trim()) {
      newErrors.address = "La dirección de despacho es obligatoria";
    }
    if (!form.region) {
      newErrors.region = "Selecciona tu región";
    }
    if (!form.commune) {
      newErrors.commune = "Selecciona tu comuna";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const created = await createOrder({
        customer_name: form.full_name.trim(),
        customer_email: form.email.trim().toLowerCase(),
        address: form.address.trim(),
        region: form.region,
        commune: form.commune,
        notes: form.notes.trim(),
        items: cart.map((p) => ({
          product_id: p.product_id,
          product_size_id: p.product_size_id,
          product_name: p.product_name,
          quantity: p.amount,
        })),
      });
      if (!created.success) {
        setSubmitError(created.message);
        setSubmitting(false);
        return;
      }

      const preference = await createPaymentPreference(created.data.order_id);
      if (!preference.success) {
        setSubmitError(preference.message);
        setSubmitting(false);
        return;
      }
      window.location.assign(preference.data.init_point);
    } catch {
      setSubmitError("Ocurrió un error al iniciar el pago con Mercado Pago");
      setSubmitting(false);
    }
  };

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

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-hover/30 border border-pink-baby/40 text-xs font-extrabold uppercase tracking-wider text-taupe-dark">
            🚚 Envíos a todo Chile · Pago con Mercado Pago
          </span>
          <h1 className="mt-3 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Checkout
          </h1>
          <p className="mt-1.5 text-xs md:text-sm text-taupe-baby/80">
            No necesitas crear cuenta · Completa tus datos y paga de forma segura
          </p>

          {!user && (
            <p className="mt-2.5 text-xs text-taupe-baby/85">
              ¿Ya tienes cuenta?{" "}
              <Link
                to="/login"
                className="font-bold text-taupe-dark underline underline-offset-2 hover:text-pink-baby transition-colors"
              >
                Inicia sesión
              </Link>{" "}
              para autocompletar tus datos y guardar esta compra en tu historial.
            </p>
          )}

          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
            <div className="rounded-3xl border-2 border-pink-baby/40 bg-white p-6 md:p-8 shadow-xs">
              <h2 className="font-serif-baby text-xl font-bold text-taupe-dark border-b border-pink-baby/20 pb-4 mb-6">
                Datos de despacho
              </h2>

              <div className="flex flex-col gap-4">
                <div>
                  <label htmlFor="full_name" className={labelClass}>
                    Nombre completo *
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Nombres y apellidos"
                    className={inputClass}
                  />
                  <FieldError message={errors.full_name} />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Correo electrónico *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    maxLength={100}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="tu@gmail.com"
                    className={inputClass}
                  />
                  <FieldError message={errors.email} />
                </div>

                <div>
                  <label htmlFor="address" className={labelClass}>
                    Calle y número *
                  </label>
                  <input
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    maxLength={300}
                    placeholder="Ej: Av. Providencia 1234, depto 56"
                    className={inputClass}
                  />
                  <FieldError message={errors.address} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="region" className={labelClass}>
                      Región *
                    </label>
                    <select
                      id="region"
                      name="region"
                      value={form.region}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Selecciona una región</option>
                      {REGIONS.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.region} />
                  </div>

                  <div>
                    <label htmlFor="commune" className={labelClass}>
                      Comuna *
                    </label>
                    <select
                      id="commune"
                      name="commune"
                      value={form.commune}
                      onChange={handleChange}
                      disabled={!form.region}
                      className={`${inputClass} disabled:opacity-60`}
                    >
                      <option value="">
                        {form.region
                          ? "Selecciona una comuna"
                          : "Primero elige la región"}
                      </option>
                      {communes.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <FieldError message={errors.commune} />
                  </div>
                </div>

                <div>
                  <label htmlFor="notes" className={labelClass}>
                    Indicaciones adicionales (opcional)
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    maxLength={500}
                    placeholder="Ej: Referencia de la dirección o regalo"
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
              disabled={submitting}
              className="w-full rounded-full bg-sky-600 hover:bg-sky-700 px-6 py-4 text-xs md:text-sm font-extrabold uppercase tracking-wide text-white transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer disabled:cursor-not-allowed disabled:bg-taupe-baby/50 price-tabular"
            >
              {submitting
                ? "Redirigiendo a Mercado Pago..."
                : `Pagar con Mercado Pago (${formatCLP(total)})`}
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-pink-baby/25 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-4">
              Resumen de Pedido
            </h2>

            <ul className="flex flex-col gap-2.5 text-xs mb-4 max-h-48 overflow-y-auto pr-1">
              {cart.map((p, index) => (
                <li
                  key={`${p.product_id}-${p.product_name}-${index}`}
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

            <div className="h-px bg-taupe-baby/15 my-4" />

            <div className="flex justify-between items-baseline font-extrabold text-taupe-dark">
              <span>Total a pagar</span>
              <span className="text-2xl price-tabular">{formatCLP(total)}</span>
            </div>

            <div className="mt-5 rounded-2xl bg-crema p-3.5 border border-pink-baby/25 text-xs space-y-1.5">
              <p className="font-bold text-taupe-dark">🔒 Pago seguro</p>
              <p className="text-taupe-baby/80 leading-relaxed">
                Pagas en el sitio de Mercado Pago con tarjeta de crédito, débito
                u otros medios. Modania Baby nunca ve los datos de tu tarjeta.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};