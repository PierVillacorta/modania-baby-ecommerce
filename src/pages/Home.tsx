import { useEffect } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useProductStore } from "../store/productStore";
import { Loading } from "../components/Loading";
import logo from "/logo.jpeg";

export const Home = () => {
  const { products, error, fetchProducts, loading } = useProductStore();

  useEffect(() => {
    if (products.length === 0) fetchProducts();
  }, [products.length, fetchProducts]);

  return (
    <div className="bg-crema min-h-screen text-taupe-baby">
    
      <section className="max-w-10/12 mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="rounded-3xl bg-linear-to-r from-pink-hover/35 via-pink-baby/20 to-crema border border-pink-baby/30 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xs">
          
          <div className="max-w-xl space-y-4 text-center md:text-left">
            <span className="inline-block px-3.5 py-1 rounded-full bg-pink-baby/25 text-taupe-dark text-xs font-bold uppercase tracking-widest">
              Nueva Colección Bebé ♥
            </span>
            <h1 className="font-serif-baby text-4xl md:text-5xl font-bold text-taupe-dark leading-tight">
              Suavidad y ternura en cada prenda
            </h1>
            <p className="text-base md:text-lg text-taupe-baby/90 leading-relaxed">
              Descubre ropa de algodón hipoalergénico, conjuntos y accesorios pensados para cuidar la piel de tu bebé desde sus primeros días.
            </p>
            <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
              <Link
                to="/categories"
                className="px-6 py-3 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark font-bold uppercase text-xs md:text-sm tracking-wide transition-all shadow-xs hover:shadow-md"
              >
                Ver catálogo completo
              </Link>
              <Link
                to="/offers"
                className="px-6 py-3 rounded-full bg-crema text-taupe-baby border border-taupe-baby/30 hover:bg-pink-hover/20 font-bold uppercase text-xs md:text-sm tracking-wide transition-all"
              >
                Ver ofertas
              </Link>
            </div>
          </div>

          {/* Imagen principal de la tienda */}
          <div className="w-56 h-56 md:w-72 md:h-72 rounded-full overflow-hidden border-4 border-crema shadow-md bg-crema shrink-0">
            <img
              src={logo}
              alt="Modania Baby Tienda Online"
              className="w-full h-full object-cover object-top scale-110"
            />
          </div>
        </div>
      </section>

      {/* 2. Listado de Productos Destacados (Requisito PDF pág. 6-7) */}
      <section className="max-w-10/12 mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 border-b border-taupe-baby/15 pb-4 gap-2">
          <div>
            <h2 className="font-serif-baby text-2xl md:text-3xl font-bold text-taupe-dark">
              Productos Destacados
            </h2>
            <p className="text-sm text-taupe-baby/80 mt-1">
              Prendas favoritas seleccionadas para tu bebé
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-bold text-pink-baby hover:text-taupe-dark transition-colors"
          >
            Explorar todo →
          </Link>
        </div>

        {loading && <Loading />}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-8 rounded-2xl text-center max-w-lg mx-auto my-8">
            <p className="font-bold text-base mb-1">No pudimos cargar el catálogo</p>
            <p className="text-sm opacity-90">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-4 px-5 py-2 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase hover:bg-taupe-dark transition-colors cursor-pointer"
            >
              Reintentar conexión
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-center py-12 text-taupe-baby/75 font-medium">
            Aún no hay productos disponibles en la tienda.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard product={product} key={product.product_id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};