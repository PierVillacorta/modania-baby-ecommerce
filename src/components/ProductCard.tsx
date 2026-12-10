import { useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { cleanProductName, formatCLP } from "../utils/format";
import { QuickViewModal } from "./modals/QuickViewModal";
import type { Product } from "../types/types";

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  const { cart } = useCartStore();
  const [addedMsg, setAddedMsg] = useState<string | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const displayName = cleanProductName(product.product_name);

  const inCart = cart
    .filter((item) => item.product_id === product.product_id)
    .reduce((acc, item) => acc + item.amount, 0);
  const stockDisponible = Math.max(0, product.stock - inCart);

  const hasOffer =
    product.offer_price != null &&
    product.offer_price > 0 &&
    product.offer_price < product.price;
  const effectivePrice = hasOffer ? product.offer_price! : product.price;
  const discountPercent = hasOffer
    ? Math.round(((product.price - effectivePrice) / product.price) * 100)
    : 0;

  const handleAddedFeedback = (message: string) => {
    setAddedMsg(message);
    setTimeout(() => setAddedMsg(null), 2000);
  };

  return (
    <>
      <div className="group flex flex-col justify-between w-full bg-white rounded-2xl border border-pink-baby/25 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden text-taupe-baby">
        {/* Imagen cuadrada */}
        <Link
          to={`/product/${product.product_id}`}
          className="relative block aspect-square w-full overflow-hidden bg-crema"
        >
          <img
            src={product.image_url.split(",")[0]}
            alt={displayName}
            className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
          />

          {/* Etiqueta de stock bajo o agotado */}
          {stockDisponible <= 0 ? (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-taupe-dark/90 text-crema text-[11px] font-bold uppercase tracking-wider">
              Agotado
            </span>
          ) : stockDisponible <= 3 ? (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-pink-baby text-white text-[11px] font-bold uppercase tracking-wider shadow-2xs price-tabular">
              ¡Últimas {stockDisponible} unid.!
            </span>
          ) : null}

          {/* Etiqueta de oferta Black Friday */}
          {hasOffer && stockDisponible > 0 && (
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider shadow-xs price-tabular">
              -{discountPercent}% OFF
            </span>
          )}
        </Link>

        {/* Contenido de la tarjeta */}
        <div className="flex flex-col flex-1 justify-between p-5 space-y-4">
          <div className="space-y-1.5">
            <Link to={`/product/${product.product_id}`}>
              <h2
                title={displayName}
                className="font-serif-baby font-bold text-lg text-taupe-dark leading-snug line-clamp-2 hover:text-pink-baby transition-colors"
              >
                {displayName}
              </h2>
            </Link>
            <p className="text-xs text-taupe-baby/80 line-clamp-2 leading-relaxed">
              {product.description || "Prenda suave y cómoda para bebé."}
            </p>
          </div>

          {/* Precio + Feedback + Botones */}
          <div className="pt-2 border-t border-taupe-baby/10 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              {hasOffer ? (
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="font-extrabold text-xl text-rose-600 price-tabular">
                    {formatCLP(effectivePrice)}
                  </span>
                  <span className="text-xs font-semibold line-through text-taupe-baby/50 price-tabular">
                    {formatCLP(product.price)}
                  </span>
                </div>
              ) : (
                <span className="font-extrabold text-xl text-taupe-dark price-tabular">
                  {product.price === 0 ? "GRATIS" : formatCLP(product.price)}
                </span>
              )}

              <span className="text-[11px] font-semibold text-taupe-baby/65 shrink-0 price-tabular">
                Stock: {stockDisponible}
              </span>
            </div>

            {addedMsg && (
              <p className="text-xs text-center py-1 px-2 rounded-lg bg-pink-hover/25 text-taupe-dark font-bold">
                ✓ {addedMsg}
              </p>
            )}

            <div className="flex items-center gap-2">
              <Link
                to={`/product/${product.product_id}`}
                className="flex-1 py-2 px-3 rounded-full border border-taupe-baby/25 text-taupe-baby hover:bg-crema text-xs font-bold uppercase text-center transition-colors"
              >
                Detalle
              </Link>
              <button
                type="button"
                onClick={() => setIsQuickViewOpen(true)}
                disabled={stockDisponible <= 0}
                className="flex-1 py-2 px-3 rounded-full bg-taupe-baby hover:bg-taupe-dark text-crema text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
              >
                {stockDisponible > 0 ? "+ Añadir" : "Sin stock"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {isQuickViewOpen && (
        <QuickViewModal
          product={product}
          onClose={() => setIsQuickViewOpen(false)}
          onAdded={handleAddedFeedback}
        />
      )}
    </>
  );
};

export default ProductCard;