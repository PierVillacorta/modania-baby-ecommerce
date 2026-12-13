import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { User } from "../types/types";
import { useAuthStore, type AuhtResponse } from "../store/authStore";
import { isValidEmail, isValidPassword } from "../utils/Validators";
import { getCommunes, REGIONS } from "../data/regions";

export const Register = () => {
  const { register } = useAuthStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const paramEmail = searchParams.get("email")?.trim() ?? "";
  const paramName = searchParams.get("name")?.trim() ?? "";
  const paramAddress = searchParams.get("address")?.trim() ?? "";
  const rawRegion = searchParams.get("region")?.trim() ?? "";
  const initialRegion = REGIONS.some((r) => r.name === rawRegion)
    ? rawRegion
    : "";
  const rawCommune = searchParams.get("commune")?.trim() ?? "";
  const initialCommune =
    initialRegion && getCommunes(initialRegion).includes(rawCommune)
      ? rawCommune
      : "";

  const [feedback, setFeedback] = useState<AuhtResponse>();
  const [name, setName] = useState<User["full_name"]>(paramName);
  const [email, setEmail] = useState<User["email"]>(paramEmail);
  const [password, setPassword] = useState<string>("");
  const [address, setAddress] = useState(paramAddress);
  const [region, setRegion] = useState(initialRegion);
  const [commune, setCommune] = useState(initialCommune);

  const communes = getCommunes(region);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !address.trim() ||
      !region ||
      !commune
    ) {
      setFeedback({
        success: false,
        message: "Todos los campos son obligatorios",
      });
      return;
    }
    if (name.trim().length > 100) {
      setFeedback({
        success: false,
        message: "El nombre no puede superar los 100 caracteres",
      });
      return;
    }
    if (email.trim().length > 100 || !isValidEmail(email.trim())) {
      setFeedback({
        success: false,
        message:
          "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com (máx. 100 caracteres)",
      });
      return;
    }
    if (address.trim().length > 300) {
      setFeedback({
        success: false,
        message: "La dirección no puede superar los 300 caracteres",
      });
      return;
    }
    if (!isValidPassword(password)) {
      setFeedback({
        success: false,
        message: "La contraseña debe tener entre 4 y 10 caracteres",
      });
      return;
    }

    const response = await register({
      full_name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      address: address.trim(),
      region,
      commune,
    });
    setFeedback(response);

    if (!response.success) {
      setPassword("");
    }
  };

  useEffect(() => {
    if (!feedback) return;
    if (feedback.success) navigate("/login");
  }, [feedback, navigate]);

  const inputClass =
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300";

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 py-12 flex items-center justify-center text-taupe-baby">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Únete a Modania Baby
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Crear Cuenta
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <form
          className="rounded-3xl border border-pink-baby/25 bg-white p-8 shadow-xs"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="mb-4">
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Nombre completo
            </label>
            <input
              id="name"
              type="text"
              maxLength={100}
              value={name}
              placeholder="Ingresa tu nombre"
              className={inputClass}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              maxLength={100}
              value={email}
              placeholder="tu@gmail.com"
              className={inputClass}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="address"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Calle y número
            </label>
            <input
              id="address"
              type="text"
              maxLength={300}
              value={address}
              placeholder="Ej: Av. Providencia 1234"
              className={inputClass}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="region"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Región
            </label>
            <select
              id="region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setCommune("");
              }}
              className={inputClass}
            >
              <option value="">Selecciona una región</option>
              {REGIONS.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label
              htmlFor="commune"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Comuna
            </label>
            <select
              id="commune"
              value={commune}
              disabled={!region}
              onChange={(e) => setCommune(e.target.value)}
              className={`${inputClass} disabled:opacity-60`}
            >
              <option value="">
                {region ? "Selecciona una comuna" : "Primero elige la región"}
              </option>
              {communes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Contraseña (4 a 10 caracteres)
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              className={inputClass}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {feedback && !feedback.success && (
            <p className="text-red-600 text-xs font-bold text-center mb-4 bg-red-50 py-2 px-3 rounded-xl border border-red-200">
              {feedback.message}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-taupe-baby px-5 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark shadow-xs hover:shadow-md active:scale-98 transition-all duration-300 cursor-pointer"
          >
            Registrarse
          </button>

          <p className="mt-6 text-center text-sm text-taupe-baby/80">
            ¿Ya tienes una cuenta?{" "}
            <Link
              to="/login"
              className="font-bold text-pink-baby hover:text-taupe-dark underline transition-colors duration-300"
            >
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
};