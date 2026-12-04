import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useProductStore } from "../store/productStore";
import { Loading } from "../components/Loading";
import ProductCard from "../components/ProductCard";
import { formatCLP } from "../utils/format";

// Umbral de precio para considerar un producto en oferta
const OFFER_PRICE = 25000;

export const Offers = () => {
  const { products, loading, error, fetchProducts } = useProductStore();

  useEffect(() => {
    if (products.length === 0) fetchProducts();
  }, [products.length, fetchProducts]);

  if (loading) return <Loading />;
  if (error)
    return (
      <p className="text-center text-red-600 mt-32 font-semibold">{error}</p>
    );

  const offers = products.filter((p) => p.price <= OFFER_PRICE);

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-10/12">
        {/* Título */}
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Precios especiales para tu bebé
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Ofertas y Oportunidades
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
          <p className="mt-4 text-sm text-taupe-baby/80">
            Prendas y accesorios seleccionados hasta {formatCLP(OFFER_PRICE)}
          </p>
        </div>

        {offers.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] bg-white/60 rounded-3xl border border-pink-baby/20 p-8">
            <p className="font-serif-baby text-2xl font-bold text-taupe-dark">
              No hay ofertas disponibles en este momento
            </p>
            <Link
              to="/categories"
              className="mt-6 px-6 py-2.5 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase hover:bg-taupe-dark transition-colors"
            >
              Ver todo el catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {offers.map((product) => (
              <div key={product.product_id} className="relative">
                <span className="absolute top-3 right-3 z-10 bg-pink-baby text-white text-[11px] font-bold uppercase px-3 py-1 rounded-full shadow-2xs">
                  Oferta
                </span>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};