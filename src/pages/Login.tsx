import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";

import type { User } from "../types/types";
import { useAuthStore, type AuhtResponse } from "../store/authStore";
import { isValidEmail, isValidPassword } from "../utils/Validators";

export const Login = () => {
  const { login, loginWithGoogle } = useAuthStore();

  const [feedback, setFeedback] = useState<AuhtResponse>();
  const [email, setEmail] = useState<User["email"]>("");
  const [password, setPassword] = useState<string>("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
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
    const response = await login(email, password);
    setFeedback(response);

    if (!response.success) {
      setEmail("");
      setPassword("");
    }
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      setFeedback({ success: false, message: "Google no entregó credenciales" });
      return;
    }
    const response = await loginWithGoogle(credentialResponse.credential);
    setFeedback(response);
  };

  useEffect(() => {
    if (!feedback) return;
    if (feedback.success) {
      alert(feedback?.message);
      navigate("/");
    } else {
      setEmail("");
      setPassword("");
    }
  }, [feedback, navigate]);

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 py-12 flex items-center justify-center text-taupe-baby">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Bienvenido de vuelta
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Iniciar Sesión
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-pink-baby/25 bg-white p-8 shadow-xs"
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
              placeholder="tu@gmail.com"
              value={email}
              className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
              onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              placeholder="••••••••"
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
            Iniciar Sesión
          </button>

          {/* Divisor Google */}
          <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-taupe-baby/45">
            <span className="h-px flex-1 bg-taupe-baby/15" />
            o continúa con
            <span className="h-px flex-1 bg-taupe-baby/15" />
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() =>
                setFeedback({
                  success: false,
                  message: "No se pudo iniciar sesión con Google",
                })
              }
              text="continue_with"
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