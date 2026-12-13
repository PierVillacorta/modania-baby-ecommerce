import { useEffect, useState } from "react";
import { useCartStore } from "../../store/cartStore";
import { useProductStore } from "../../store/productStore";
import { cleanProductName, formatCLP } from "../../utils/format";
import type { CartProduct, Product, ProductSize } from "../../types/types";

type ProductDetailModalProps = {
  product: Product | null;
  onClose: () => void;
};

const getNormalizedSizes = (product: Product): ProductSize[] => {
  if (product.sizes && product.sizes.length > 0) {
    return product.sizes;
  }
  return [{ size_name: "Talla Única", stock: product.stock }];
};

export const ProductDetailModal = ({
  product,
  onClose,
}: ProductDetailModalProps) => {
  const { cart, addProduct } = useCartStore();
  const { categories, fetchCategories } = useProductStore();

  const [gallery, setGallery] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [addedMsg, setAddedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  useEffect(() => {
    if (!product) return;

    const sizes = getNormalizedSizes(product);
    const bestSize =
      sizes.find((s) => s.stock > 0)?.size_name ?? sizes[0].size_name;
    setSelectedSize(bestSize);
    setActiveIndex(0);
    setQuantity(1);
    setAddedMsg(null);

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

    let cancelled = false;
    Promise.all(
      candidates.map(
        (src) =>
          new Promise<string | null>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(src);
            img.onerror = () => resolve(null);
            img.src = src;
          }),
      ),
    ).then((loaded) => {
      if (cancelled) return;
      const validExtras = Array.from(
        new Set(loaded.filter((s): s is string => Boolean(s))),
      );
      setGallery(mainImg ? [mainImg, ...validExtras] : validExtras);
    });

    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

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

  const quantityInCart = cart
    .filter(
      (item) =>
        item.product_id === product.product_id &&
        item.product_name === fullNameWithSize,
    )
    .reduce((acc, item) => acc + item.amount, 0);

  const stockDisponible = Math.max(0, activeSizeObj.stock - quantityInCart);
  const safeQuantity =
    stockDisponible > 0 ? Math.min(quantity, stockDisponible) : 1;

  const handleSelectSize = (sizeName: string) => {
    setSelectedSize(sizeName);
    setQuantity(1);
    setAddedMsg(null);
  };

  const handleAddToCart = () => {
    if (stockDisponible <= 0) return;

    const productWithSize: CartProduct = {
      ...product,
      amount: 1,
      price: effectivePrice,
      stock: activeSizeObj.stock,
      product_name: fullNameWithSize,
      selected_size: activeSizeObj.size_name,
      product_size_id: activeSizeObj.product_size_id,
      image_url: gallery[0] || product.image_url.split(",")[0],
    };

    let lastMessage = "Producto agregado al carrito";
    for (let i = 0; i < safeQuantity; i++) {
      const res = addProduct(productWithSize);
      lastMessage = res.message;
      if (!res.success) break;
    }

    setQuantity(1);
    setAddedMsg(`${lastMessage} · ${activeSizeObj.size_name} × ${safeQuantity}`);
    setTimeout(() => setAddedMsg(null), 2200);
  };

  const currentImg =
    gallery[activeIndex] || product.image_url.split(",")[0] || "";

  return (
    <div
      className="modal modal-open bg-taupe-dark/50 backdrop-blur-[2px] p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="modal-box relative w-full max-w-4xl overflow-hidden rounded-3xl border border-pink-baby/25 bg-white p-0 text-taupe-baby shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del producto"
          className="absolute top-4 right-4 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-lg font-bold text-taupe-dark shadow-sm transition-colors hover:bg-taupe-baby hover:text-crema"
        >
          ×
        </button>

        <div className="grid md:grid-cols-2">
          {/* Columna izquierda: Galería estilo vista rápida */}
          <div className="flex flex-col items-center justify-center gap-4 bg-pink-hover/15 p-6 sm:p-8">
            <div className="group relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl border-2 border-crema bg-white shadow-xs">
              <img
                src={currentImg}
                alt={displayName}
                className="h-full w-full scale-105 object-cover transition-transform duration-500 group-hover:scale-110"
              />

              {hasOffer && (
                <span className="price-tabular absolute top-3 left-3 rounded-full bg-rose-600 px-3 py-1 text-xs font-black uppercase tracking-wider text-white shadow-2xs">
                  -{discountPercent}% OFF
                </span>
              )}

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === 0 ? gallery.length - 1 : prev - 1,
                      )
                    }
                    aria-label="Foto anterior"
                    className="absolute top-1/2 left-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 font-bold text-taupe-dark shadow-2xs transition-colors hover:bg-taupe-baby hover:text-crema"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === gallery.length - 1 ? 0 : prev + 1,
                      )
                    }
                    aria-label="Foto siguiente"
                    className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 font-bold text-taupe-dark shadow-2xs transition-colors hover:bg-taupe-baby hover:text-crema"
                  >
                    ›
                  </button>
                  <span className="price-tabular absolute right-3 bottom-3 rounded-full bg-taupe-dark/75 px-2.5 py-0.5 text-[11px] font-bold text-crema">
                    {activeIndex + 1} / {gallery.length}
                  </span>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2.5">
                {gallery.map((imgSrc, idx) => (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-14 w-14 cursor-pointer overflow-hidden rounded-xl border-2 bg-white transition-all ${
                      activeIndex === idx
                        ? "scale-105 border-pink-baby shadow-2xs"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${displayName} vista ${idx + 1}`}
                      className="h-full w-full scale-105 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Columna derecha: Información, tallas y compra */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-pink-baby">
                  {categoryName}
                </p>
                <h3 className="mt-1 font-serif-baby text-2xl sm:text-3xl font-bold leading-snug text-taupe-dark">
                  {displayName}
                </h3>
                <div className="mt-2.5 h-1 w-12 rounded-full bg-pink-baby" />
              </div>

              <p className="text-sm leading-relaxed text-taupe-baby/85">
                {product.description ||
                  "Prenda confeccionada con telas suaves y delicadas para el confort diario de tu bebé."}
              </p>

              {/* Bloque de precio */}
              <div className="rounded-2xl bg-crema/60 px-4 py-3 border border-pink-baby/20">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-taupe-baby/60">
                  Precio
                </span>
                {hasOffer ? (
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-2.5">
                    <span className="price-tabular text-2xl sm:text-3xl font-extrabold text-rose-600">
                      {formatCLP(effectivePrice)}
                    </span>
                    <span className="price-tabular text-sm font-semibold text-taupe-baby/50 line-through">
                      {formatCLP(product.price)}
                    </span>
                    <span className="price-tabular rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-black uppercase text-white">
                      -{discountPercent}% OFF
                    </span>
                  </div>
                ) : (
                  <p className="price-tabular mt-0.5 text-2xl sm:text-3xl font-extrabold text-taupe-dark">
                    {product.price === 0 ? "GRATIS" : formatCLP(product.price)}
                  </p>
                )}
              </div>

              {/* Selector de talla */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe-dark">
                    Talla / Medida
                  </span>
                  <span className="text-[11px] font-semibold text-taupe-baby/70">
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
                        onClick={() => handleSelectSize(sizeObj.size_name)}
                        className={`price-tabular cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                          isSelected
                            ? outOfStock
                              ? "border-red-600 bg-red-600 text-white"
                              : "border-taupe-baby bg-taupe-baby text-crema shadow-2xs"
                            : outOfStock
                              ? "border-gray-200 bg-gray-100 text-gray-400 line-through"
                              : "border-pink-baby/30 bg-crema/60 text-taupe-dark hover:border-taupe-baby"
                        }`}
                      >
                        {sizeObj.size_name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cantidad y stock disponible */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe-dark">
                    Cantidad
                  </span>
                  <div className="inline-flex items-center rounded-full border border-pink-baby/35 bg-crema/60">
                    <button
                      type="button"
                      disabled={stockDisponible <= 0 || safeQuantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Disminuir cantidad"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center font-bold text-taupe-dark transition-colors hover:text-pink-baby disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="price-tabular min-w-8 text-center text-xs font-extrabold text-taupe-dark">
                      {stockDisponible > 0 ? safeQuantity : 0}
                    </span>
                    <button
                      type="button"
                      disabled={
                        stockDisponible <= 0 || safeQuantity >= stockDisponible
                      }
                      onClick={() =>
                        setQuantity((q) => Math.min(stockDisponible, q + 1))
                      }
                      aria-label="Aumentar cantidad"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center font-bold text-taupe-dark transition-colors hover:text-pink-baby disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      stockDisponible > 0 ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  />
                  <p className="price-tabular text-xs font-semibold">
                    {stockDisponible > 0
                      ? `${stockDisponible} disponibles en ${activeSizeObj.size_name}`
                      : `${activeSizeObj.size_name} agotada`}
                  </p>
                </div>
              </div>

              {addedMsg && (
                <p className="rounded-xl bg-pink-hover/25 px-3 py-2 text-center text-xs font-bold text-taupe-dark">
                  ✓ {addedMsg}
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3 pt-4 border-t border-taupe-baby/10">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stockDisponible <= 0}
                className="flex-1 cursor-pointer rounded-full bg-taupe-baby px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wide text-crema shadow-xs transition-all duration-300 hover:bg-taupe-dark hover:shadow-md active:scale-98 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {stockDisponible > 0
                  ? `Añadir al carrito · ${formatCLP(effectivePrice * safeQuantity)}`
                  : "Talla agotada"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-taupe-baby/25 px-5 py-3.5 text-xs font-bold uppercase tracking-wide text-taupe-baby transition-colors hover:bg-crema"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};