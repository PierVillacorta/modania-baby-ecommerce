import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "../types/types";
import { useAuthStore, type AuhtResponse } from "../store/authStore";
import { isValidEmail, isValidPassword } from "../utils/Validators";

export const Register = () => {
  const { register } = useAuthStore();
  const [feedback, setFeedback] = useState<AuhtResponse>();
  const [name, setName] = useState<User["full_name"]>("");
  const [email, setEmail] = useState<User["email"]>("");
  const [password, setPassword] = useState<string>("");
  const [address, setAddress] = useState("");
  const [region, setRegion] = useState("");
  const [commune, setCommune] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !address.trim() ||
      !region.trim() ||
      !commune.trim()
    ) {
      setFeedback({
        success: false,
        message: "Todos los campos son obligatorios",
      });
      return;
    }
    if (!isValidEmail(email)) {
      setFeedback({
        success: false,
        message:
          "Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com",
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
      full_name: name,
      email,
      password,
      address,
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
        >
          {/* Nombre del usuario */}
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
              value={name}
              placeholder="Ingresa tu nombre"
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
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
              value={email}
              placeholder="tu@gmail.com"
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {[
            {
              id: "address",
              label: "Calle y número",
              value: address,
              set: setAddress,
              placeholder: "Ej: Av. Providencia 1234",
            },
            {
              id: "region",
              label: "Región",
              value: region,
              set: setRegion,
              placeholder: "Ej: Región Metropolitana",
            },
            {
              id: "commune",
              label: "Comuna",
              value: commune,
              set: setCommune,
              placeholder: "Ej: Providencia",
            },
          ].map(({ id, label, value, set, placeholder }) => (
            <div key={id} className="mb-4">
              <label
                htmlFor={id}
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
              >
                {label}
              </label>
              <input
                id={id}
                type="text"
                value={value}
                placeholder={placeholder}
                className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
                onChange={(e) => set(e.target.value)}
              />
            </div>
          ))}

          {/* Password */}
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
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {feedback && !feedback.success && (
            <p className="text-red-600 text-xs font-bold text-center mb-4 bg-red-50 py-2 px-3 rounded-xl border border-red-200">
              {feedback.message}
            </p>
          )}

          {/* Botón */}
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