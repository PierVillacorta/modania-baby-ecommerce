import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useAuthStore } from "../store/authStore";
import { isValidEmail } from "../utils/Validators";

export const Login = () => {
  const { user, login, loginWithGoogle } = useAuthStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const isStaff = user.role === "ADMIN" || user.role === "SELLER";
    return <Navigate to={isStaff ? "/admin" : "/"} replace />;
  }

  const finishAuthRedirect = () => {
    const loggedUser = useAuthStore.getState().user;
    const isStaff = loggedUser?.role === "ADMIN" || loggedUser?.role === "SELLER";
    navigate(isStaff ? "/admin" : "/", { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Ingresa tu correo y contraseña");
      return;
    }
    if (cleanEmail.length > 100) {
      setError("El correo no puede superar los 100 caracteres");
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError("Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com");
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

    finishAuthRedirect();
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (submitting) return;
    const credential = credentialResponse.credential;
    if (!credential) {
      setError("No se recibió la credencial de Google");
      return;
    }

    setSubmitting(true);
    setError(null);

    const response = await loginWithGoogle(credential);
    setSubmitting(false);

    if (!response.success) {
      setError(response.message || "No se pudo iniciar sesión con Google");
      return;
    }

    finishAuthRedirect();
  };

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 py-12 flex items-center justify-center text-taupe-baby">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Modania Baby
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Iniciar Sesión
          </h1>
          <p className="mt-2 text-xs text-taupe-baby/75">
            Ingresa a tu cuenta para revisar tus pedidos o gestionar la tienda
          </p>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-pink-baby/25 bg-white p-8 shadow-xs"
          noValidate
        >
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
              maxLength={100}
              placeholder="tu@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
            />
          </div>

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
              placeholder="••••••••"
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
            {submitting ? "Verificando..." : "Ingresar"}
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-taupe-baby/50">
            <span className="h-px flex-1 bg-taupe-baby/15" />
            <span>O continúa con</span>
            <span className="h-px flex-1 bg-taupe-baby/15" />
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("No se pudo completar el acceso con Google")}
              shape="pill"
              text="signin_with"
            />
          </div>

          <p className="mt-6 text-center text-sm text-taupe-baby/80">
            ¿No tienes una cuenta?{" "}
            <Link
              to="/register"
              className="font-bold text-pink-baby hover:text-taupe-dark underline transition-colors duration-300"
            >
              Regístrate aquí
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
};