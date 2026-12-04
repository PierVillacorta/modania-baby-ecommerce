import { useEffect, useState } from "react";
import { useProductStore } from "../store/productStore";
import { Loading } from "../components/Loading";
import ProductCard from "../components/ProductCard";
import type { Category } from "../types/types";

export const Categories = () => {
  const { products, categories, loading, fetchProducts, fetchCategories } =
    useProductStore();
  const [selected, setSelected] = useState<Category | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (products.length === 0) fetchProducts();
    if (categories.length === 0) fetchCategories();
  }, [products.length, categories.length, fetchProducts, fetchCategories]);

  if (loading) return <Loading />;

  // Filtrado por categoría seleccionada + texto del buscador
  const filtered = products.filter((p) => {
    const matchesCategory = selected
      ? p.category_id == selected.category_id
      : true;
    const matchesSearch =
      p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description &&
        p.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-10/12">
        {/* Encabezado */}
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Explora nuestra colección
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Categorías y Catálogo
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        {/* Buscador rápido */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar prenda, talla (ej. 0-6M, vestido, zapatos)..."
              className="w-full px-5 py-3 pr-10 rounded-full bg-white border border-pink-baby/35 text-sm text-taupe-dark placeholder:text-taupe-baby/50 focus:outline-none focus:border-taupe-baby shadow-2xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-taupe-baby/60 hover:text-taupe-dark cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Tabs de categorías */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-10">
          <button
            onClick={() => setSelected(null)}
            className={`px-5 py-2 rounded-full text-xs md:text-sm font-bold uppercase tracking-wide transition-all duration-300 cursor-pointer ${
              selected === null
                ? "bg-taupe-baby text-crema shadow-xs"
                : "bg-white text-taupe-baby border border-pink-baby/30 hover:bg-pink-hover/20"
            }`}
          >
            Todas ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.category_id}
              onClick={() => setSelected(cat)}
              className={`px-5 py-2 rounded-full text-xs md:text-sm font-bold uppercase tracking-wide transition-all duration-300 cursor-pointer ${
                selected?.category_id === cat.category_id
                  ? "bg-taupe-baby text-crema shadow-xs"
                  : "bg-white text-taupe-baby border border-pink-baby/30 hover:bg-pink-hover/20"
              }`}
            >
              {cat.category_name}
            </button>
          ))}
        </div>

        {/* Subtítulo con contador */}
        <div className="flex items-baseline justify-between mb-6 border-b border-taupe-baby/15 pb-3">
          <h2 className="font-serif-baby text-2xl font-bold text-taupe-dark">
            {selected ? selected.category_name : "Todos los artículos"}
          </h2>
          <span className="text-xs font-semibold text-taupe-baby/70">
            Mostrando {filtered.length}{" "}
            {filtered.length === 1 ? "producto" : "productos"}
          </span>
        </div>

        {/* Grid de productos */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white/60 rounded-3xl border border-pink-baby/20">
            <p className="text-base font-semibold text-taupe-baby/80">
              No encontramos prendas que coincidan con tu búsqueda.
            </p>
            {(selected || searchTerm) && (
              <button
                onClick={() => {
                  setSelected(null);
                  setSearchTerm("");
                }}
                className="mt-4 px-5 py-2 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase hover:bg-taupe-dark transition-colors cursor-pointer"
              >
                Ver todo el catálogo
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};