import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import { useProductStore } from "../../store/productStore";
import { cleanProductName, formatCLP } from "../../utils/format";
import type { Product, ProductSize } from "../../types/types";

type QuickViewModalProps = {
  product: Product;
  onClose: () => void;
  onAdded: (message: string) => void;
};

const getNormalizedSizes = (product: Product): ProductSize[] => {
  if (product.sizes && product.sizes.length > 0) {
    return product.sizes;
  }
  return [{ size_name: "Talla Única", stock: product.stock }];
};

export const QuickViewModal = ({
  product,
  onClose,
  onAdded,
}: QuickViewModalProps) => {
  const { cart, addProduct } = useCartStore();
  const { categories } = useProductStore();

  const sizes = getNormalizedSizes(product);
  const firstAvailable =
    sizes.find((s) => s.stock > 0)?.size_name ?? sizes[0].size_name;

  const [selectedSize, setSelectedSize] = useState<string>(firstAvailable);
  const [gallery, setGallery] = useState<string[]>([]);
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);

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
  const inCartForSize = cart
    .filter(
      (item) =>
        item.product_id === product.product_id &&
        item.product_name === fullNameWithSize
    )
    .reduce((acc, item) => acc + item.amount, 0);

  const stockDisponible = Math.max(0, activeSizeObj.stock - inCartForSize);

  useEffect(() => {
    const list = getNormalizedSizes(product);
    const best = list.find((s) => s.stock > 0)?.size_name ?? list[0].size_name;
    setSelectedSize(best);
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    setQuantity(1);
  }, [selectedSize]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const fromDb = product.image_url
      ? product.image_url
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean)
      : [];

    const mainImg = fromDb[0] ?? "";
    setGallery(mainImg ? [mainImg] : []);
    setSelectedImg(0);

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

  const handleConfirmAdd = () => {
    if (stockDisponible <= 0) return;
    const unitsToAdd = Math.min(quantity, stockDisponible);

    const productWithSize = {
      ...product,
      price: effectivePrice,
      stock: activeSizeObj.stock,
      product_name: fullNameWithSize,
      selected_size: activeSizeObj.size_name,
      product_size_id: activeSizeObj.product_size_id,
      image_url: gallery[0] || product.image_url.split(",")[0],
    };

    let lastMsg = "Producto agregado al carrito";
    for (let i = 0; i < unitsToAdd; i++) {
      const res = addProduct(productWithSize);
      lastMsg = res.message;
    }

    onAdded(
      unitsToAdd > 1
        ? `${unitsToAdd} unid. añadidas · Talla: ${activeSizeObj.size_name}`
        : `${lastMsg} · Talla: ${activeSizeObj.size_name}`
    );
    onClose();
  };

  const currentImg =
    gallery[selectedImg] || product.image_url.split(",")[0] || "";

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-taupe-dark/50 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-pink-baby/30 shadow-xl text-taupe-baby"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute top-4 right-4 z-10 h-9 w-9 rounded-full bg-crema/90 hover:bg-pink-hover text-taupe-dark font-bold flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Galería */}
          <div className="bg-crema p-5 flex flex-col justify-center gap-3">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-pink-baby/15">
              <img
                src={currentImg}
                alt={displayName}
                className="w-full h-full object-cover scale-105"
              />
              {hasOffer && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider shadow-xs price-tabular">
                  -{discountPercent}% OFF
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
                {gallery.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedImg(idx)}
                    className={`h-12 w-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 bg-white ${
                      selectedImg === idx
                        ? "border-pink-baby scale-105"
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${displayName} ${idx + 1}`}
                      className="w-full h-full object-cover scale-105"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selección de talla y cantidad */}
          <div className="p-6 md:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-baby">
                {categoryName}
              </p>

              <h3 className="font-serif-baby text-2xl font-bold text-taupe-dark leading-snug">
                {displayName}
              </h3>

              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-taupe-baby/10 pb-2.5">
                {hasOffer ? (
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-rose-600 price-tabular">
                      {formatCLP(effectivePrice)}
                    </span>
                    <span className="text-xs font-semibold line-through text-taupe-baby/50 price-tabular">
                      {formatCLP(product.price)}
                    </span>
                  </div>
                ) : (
                  <span className="text-2xl font-extrabold text-taupe-dark price-tabular">
                    {product.price === 0 ? "GRATIS" : formatCLP(product.price)}
                  </span>
                )}

                <span
                  className={`text-xs font-bold price-tabular ${
                    stockDisponible > 0 ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {stockDisponible > 0
                    ? `${stockDisponible} disponibles en esta talla`
                    : "Talla agotada"}
                </span>
              </div>

              {/* Selector de Tallas con estado de stock */}
              <div>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-taupe-dark mb-2">
                  Selecciona Talla / Medida
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((sizeObj) => {
                    const isSelected = selectedSize === sizeObj.size_name;
                    const outOfStock = sizeObj.stock <= 0;

                    return (
                      <button
                        key={sizeObj.size_name}
                        type="button"
                        onClick={() => setSelectedSize(sizeObj.size_name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border price-tabular ${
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

              <div className="rounded-2xl bg-crema/70 border border-pink-baby/20 p-3 max-h-28 overflow-y-auto">
                <p className="text-xs text-taupe-baby/90 leading-relaxed whitespace-pre-line">
                  {product.description ||
                    "Prenda confeccionada con telas suaves y delicadas para el confort diario de tu bebé."}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {stockDisponible > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe-dark">
                    Cantidad
                  </span>
                  <div className="flex items-center gap-3 rounded-full border border-taupe-baby/25 bg-crema/50 px-3 py-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-6 h-6 font-extrabold text-taupe-dark disabled:opacity-35 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="min-w-5 text-center text-sm font-extrabold text-taupe-dark price-tabular">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(stockDisponible, q + 1))
                      }
                      disabled={quantity >= stockDisponible}
                      className="w-6 h-6 font-extrabold text-taupe-dark disabled:opacity-35 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmAdd}
                disabled={stockDisponible <= 0}
                className="w-full py-3 px-5 rounded-full bg-taupe-baby hover:bg-taupe-dark text-crema text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs price-tabular"
              >
                {stockDisponible > 0
                  ? `Confirmar y añadir (${quantity})`
                  : "Talla sin stock disponible"}
              </button>

              <Link
                to={`/product/${product.product_id}`}
                onClick={onClose}
                className="block text-center text-xs font-bold text-taupe-baby/80 hover:text-taupe-dark underline underline-offset-4"
              >
                Ver página completa del producto
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};