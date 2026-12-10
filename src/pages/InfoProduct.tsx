import { useState, useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { useProductStore } from "../store/productStore";
import { Loading } from "../components/Loading";
import { cleanProductName, formatCLP } from "../utils/format";
import type { Product, ProductSize } from "../types/types";

const getNormalizedSizes = (product: Product): ProductSize[] => {
  if (product.sizes && product.sizes.length > 0) {
    return product.sizes;
  }
  return [{ size_name: "Talla Única", stock: product.stock }];
};

export const InfoProduct = () => {
  const { product_id } = useParams();
  const { cart, addProduct } = useCartStore();
  const { products, categories, loading, fetchProducts, fetchCategories } =
    useProductStore();

  const [addedMsg, setAddedMsg] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<string>("");

  useEffect(() => {
    if (products.length === 0) fetchProducts();
    if (categories.length === 0) fetchCategories();
  }, [products.length, categories.length, fetchProducts, fetchCategories]);

  const prdId = Number(product_id);
  const product = products.find((p) => p.product_id === prdId);

  useEffect(() => {
    if (!product) return;

    const sizes = getNormalizedSizes(product);
    const best =
      sizes.find((s) => s.stock > 0)?.size_name ?? sizes[0].size_name;
    setSelectedSize(best);
    setActiveIndex(0);

    const fromDb = product.image_url
      ? product.image_url
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean)
      : [];

    const mainImg = fromDb[0] ?? "";
    setGallery(mainImg ? [mainImg] : []);

    const baseCode = product.product_code.trim();
    const candidates = [
      ...fromDb.slice(1),
      `/products/${baseCode}-2.jpg`,
      `/products/${baseCode}-3.jpg`,
      `/products/${baseCode}-4.jpg`,
    ];

    Promise.all(
      candidates.map(
        (src) =>
          new Promise<string | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(src);
            img.onerror = () => resolve(null);
            img.src = src;
          })
      )
    ).then((loaded) => {
      const validExtras = Array.from(
        new Set(loaded.filter((s): s is string => Boolean(s)))
      );
      setGallery(mainImg ? [mainImg, ...validExtras] : validExtras);
    });
  }, [product]);

  if (loading) return <Loading />;

  if (!loading && products.length > 0 && !product) {
    return <Navigate to="/not-found" replace />;
  }

  if (!product) return <Loading />;

  const sizes = getNormalizedSizes(product);
  const displayName = cleanProductName(product.product_name);
  const categoryName =
    categories.find((c) => c.category_id === product.category_id)
      ?.category_name ?? "Colección Modania Baby";

  const hasOffer =
    product.offer_price != null &&
    product.offer_price > 0 &&
    product.offer_price < product.price;
  const effectivePrice = hasOffer ? product.offer_price! : product.price;
  const discountPercent = hasOffer
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const activeSizeObj =
    sizes.find((s) => s.size_name === selectedSize) ?? sizes[0];
  const fullNameWithSize = `${displayName} (${activeSizeObj.size_name})`;

  const quantityCart = cart
    .filter(
      (item) =>
        item.product_id === product.product_id &&
        item.product_name === fullNameWithSize
    )
    .reduce((acc, item) => acc + item.amount, 0);

  const stockDisponible = Math.max(0, activeSizeObj.stock - quantityCart);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const handlePay = () => {
    if (stockDisponible > 0) {
      const productWithSize = {
        ...product,
        price: effectivePrice,
        stock: activeSizeObj.stock,
        product_name: fullNameWithSize,
        selected_size: activeSizeObj.size_name,
        product_size_id: activeSizeObj.product_size_id,
        image_url: gallery[0] || product.image_url.split(",")[0],
      };
      const res = addProduct(productWithSize);
      setAddedMsg(`${res.message} · Talla: ${activeSizeObj.size_name}`);
      setTimeout(() => setAddedMsg(null), 2200);
    }
  };

  const currentImg =
    gallery[activeIndex] || product.image_url.split(",")[0] || "";

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 lg:px-8 py-10 text-taupe-baby">
      <div className="mx-auto max-w-6xl">
        <div className="grid overflow-hidden rounded-3xl bg-white border border-pink-baby/25 shadow-xs md:grid-cols-2">
          {/* Galería */}
          <div className="flex flex-col items-center justify-center bg-pink-hover/15 p-6 md:p-10 gap-4">
            <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-2xl border-2 border-crema shadow-sm bg-white group">
              <img
                src={currentImg}
                alt={displayName}
                className="h-full w-full object-cover scale-105 transition-transform duration-500 group-hover:scale-110"
              />

              {hasOffer && (
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black uppercase tracking-wider shadow-xs price-tabular">
                  -{discountPercent}% OFF
                </span>
              )}

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-taupe-dark font-bold shadow-sm hover:bg-taupe-baby hover:text-crema transition-colors cursor-pointer flex items-center justify-center"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Foto siguiente"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-taupe-dark font-bold shadow-sm hover:bg-taupe-baby hover:text-crema transition-colors cursor-pointer flex items-center justify-center"
                  >
                    ›
                  </button>
                  <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-taupe-dark/75 text-crema text-[11px] font-bold price-tabular">
                    {activeIndex + 1} / {gallery.length}
                  </span>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex flex-wrap justify-center gap-3">
                {gallery.map((imgSrc, idx) => (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-16 w-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
                      activeIndex === idx
                        ? "border-pink-baby scale-105 shadow-xs"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${displayName} vista ${idx + 1}`}
                      className="h-full w-full object-cover scale-105"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información */}
          <div className="flex flex-col justify-center p-8 md:p-12">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
              {categoryName}
            </p>

            <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark leading-tight">
              {displayName}
            </h1>

            <div className="mt-4 h-1 w-14 rounded-full bg-pink-baby" />

            <p className="mt-5 leading-relaxed text-taupe-baby/85 text-sm md:text-base">
              {product.description ||
                "Prenda confeccionada con telas suaves y delicadas para el confort diario de tu bebé."}
            </p>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-taupe-baby/60">
                Precio
              </p>
              {hasOffer ? (
                <div className="mt-1 flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-rose-600 price-tabular">
                    {formatCLP(effectivePrice)}
                  </span>
                  <span className="text-base font-semibold line-through text-taupe-baby/50 price-tabular">
                    {formatCLP(product.price)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-black uppercase price-tabular">
                    -{discountPercent}% OFF
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-3xl font-extrabold text-taupe-dark price-tabular">
                  {product.price === 0 ? "GRATIS" : formatCLP(product.price)}
                </p>
              )}
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-taupe-dark">
                  Selecciona Talla / Medida
                </span>
                <span className="text-[11px] text-taupe-baby/70 font-semibold">
                  Algodón hipoalergénico
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((sizeObj) => {
                  const isSelected = selectedSize === sizeObj.size_name;
                  const outOfStock = sizeObj.stock <= 0;

                  return (
                    <button
                      key={sizeObj.size_name}
                      type="button"
                      onClick={() => setSelectedSize(sizeObj.size_name)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border price-tabular ${
                        isSelected
                          ? outOfStock
                            ? "bg-red-600 text-white border-red-600"
                            : "bg-taupe-baby text-crema border-taupe-baby shadow-2xs"
                          : outOfStock
                            ? "bg-gray-100 text-gray-400 border-gray-200 line-through"
                            : "bg-crema/60 text-taupe-dark border-pink-baby/30 hover:border-taupe-baby"
                      }`}
                    >
                      {sizeObj.size_name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 rounded-2xl bg-crema/70 p-3.5 border border-pink-baby/20 text-xs">
              <div>
                <span className="block font-bold text-taupe-dark">Material</span>
                <span className="text-taupe-baby/80">Suave al tacto, sin roce</span>
              </div>
              <div>
                <span className="block font-bold text-taupe-dark">Despacho</span>
                <span className="text-taupe-baby/80">Todo el Perú vía Shalom</span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  stockDisponible > 0 ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
              <p className="text-sm font-semibold price-tabular">
                {stockDisponible > 0
                  ? `${stockDisponible} unidades disponibles en talla ${activeSizeObj.size_name}`
                  : `Talla ${activeSizeObj.size_name} agotada`}
              </p>
            </div>

            {addedMsg && (
              <p className="mt-4 text-xs text-center py-2 px-3 rounded-xl bg-pink-hover/25 text-taupe-dark font-bold">
                ✓ {addedMsg}
              </p>
            )}

            <button
              onClick={handlePay}
              disabled={stockDisponible <= 0}
              className="mt-6 w-full rounded-full bg-taupe-baby px-6 py-4
                text-sm font-bold uppercase tracking-wide text-crema
                transition-all duration-300 cursor-pointer
                hover:bg-taupe-dark shadow-xs hover:shadow-md
                active:scale-98
                disabled:cursor-not-allowed disabled:opacity-40"
            >
              {stockDisponible > 0
                ? "+ Agregar al carrito"
                : "Talla agotada"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};