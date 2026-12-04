import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-crema flex items-center justify-center px-4 text-center text-taupe-baby">
      <div className="max-w-md bg-white rounded-3xl border border-pink-baby/25 p-10 shadow-xs">
        <h1 className="font-serif-baby text-8xl font-extrabold text-pink-baby">
          404
        </h1>
        <p className="font-serif-baby text-2xl font-bold mt-4 text-taupe-dark">
          Página no encontrada
        </p>
        <p className="py-4 text-sm text-taupe-baby/80 leading-relaxed">
          Lo sentimos, la página que estás buscando no existe o fue movida.
        </p>
        <Link
          to="/"
          className="inline-block mt-2 px-6 py-3 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase tracking-wide hover:bg-taupe-dark transition-colors shadow-xs"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;