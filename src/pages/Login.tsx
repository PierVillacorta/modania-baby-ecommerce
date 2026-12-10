import React, { useState } from "react";
import {  Navigate, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export const Login = () => {
  const { user, login } = useAuthStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Si ya inició sesión como staff, entra directo al panel
  if (user && (user.role === "ADMIN" || user.role === "SELLER")) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Ingresa tu correo y contraseña");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Formato de correo inválido");
      return;
    }

    setSubmitting(true);
    setError(null);

    const response = await login(cleanEmail, password);
    setSubmitting(false);

    if (!response.success) {
      setError(response.message || "Credenciales incorrectas");
      setPassword("");
      return;
    }

    navigate("/admin", { replace: true });
  };

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 py-12 flex items-center justify-center text-taupe-baby">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Modania Baby Perú
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Acceso Administración
          </h1>
          <p className="mt-2 text-xs text-taupe-baby/75">
            Panel exclusivo para gestión de pedidos Shalom e inventario
          </p>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-pink-baby/25 bg-white p-8 shadow-xs"
          noValidate
        >
          {/* Email */}
          <div className="mb-5">
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="admin@modaniababy.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label
              htmlFor="password"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-taupe-dark"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              placeholder="••••••••••••"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
            />
          </div>

          {error && (
            <p className="text-red-600 text-xs font-bold text-center mb-4 bg-red-50 py-2.5 px-3 rounded-xl border border-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-taupe-baby px-5 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark shadow-xs hover:shadow-md active:scale-98 transition-all duration-300 cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Verificando..." : "Ingresar al Panel"}
          </button>
        </form>
      </div>
    </section>
  );
};