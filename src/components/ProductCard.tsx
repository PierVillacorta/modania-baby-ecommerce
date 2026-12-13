import { useState } from "react";
import { formatCLP } from "../utils/format";
import { ProductDetailModal } from "../components/modals/ProductQuickViewModal";
import type { Product } from "../types/types";

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  const [openModal, setOpenModal] = useState(false);

  const hasOffer =
    product.offer_price != null &&
    product.offer_price > 0 &&
    product.offer_price < product.price;
  const effectivePrice = hasOffer ? product.offer_price! : product.price;

  return (
    <>
      <div className="group flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-pink-baby/25 bg-white text-taupe-baby shadow-xs transition-all duration-300 hover:shadow-md">
        {/* Imagen cuadrada a sangre con scale-105 para recortar bordes oscuros de captura */}
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="relative block aspect-square w-full cursor-pointer overflow-hidden bg-crema text-left"
        >
          <img
            src={product.image_url.split(",")[0]}
            alt={product.product_name}
            className="h-full w-full scale-105 object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Etiqueta de stock bajo o agotado */}
          {product.stock <= 0 ? (
            <span className="absolute top-3 left-3 rounded-full bg-taupe-dark/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-crema">
              Agotado
            </span>
          ) : product.stock <= 3 ? (
            <span className="absolute top-3 left-3 rounded-full bg-pink-baby px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-2xs">
              ¡Últimas {product.stock} unid.!
            </span>
          ) : null}
        </button>

        {/* Contenido de la tarjeta */}
        <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setOpenModal(true)}
              className="cursor-pointer text-left"
            >
              <h2
                title={product.product_name}
                className="line-clamp-2 font-serif-baby text-lg font-bold leading-snug text-taupe-dark transition-colors hover:text-pink-baby"
              >
                {product.product_name}
              </h2>
            </button>
            <p className="line-clamp-2 text-xs leading-relaxed text-taupe-baby/80">
              {product.description || "Prenda suave y cómoda para bebé."}
            </p>
          </div>

          {/* Precio + Botón Ver detalle */}
          <div className="space-y-3 border-t border-taupe-baby/10 pt-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="price-tabular text-xl font-extrabold text-taupe-dark">
                  {effectivePrice === 0
                    ? "GRATIS"
                    : formatCLP(effectivePrice)}
                </span>
                {hasOffer && (
                  <span className="price-tabular text-xs font-semibold text-taupe-baby/50 line-through">
                    {formatCLP(product.price)}
                  </span>
                )}
              </div>
              <span className="price-tabular text-[11px] font-semibold text-taupe-baby/65">
                Stock: {product.stock}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setOpenModal(true)}
              className="w-full cursor-pointer rounded-full bg-taupe-baby px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wide text-crema shadow-2xs transition-colors hover:bg-taupe-dark"
            >
              Ver detalle
            </button>
          </div>
        </div>
      </div>

      <ProductDetailModal
        product={openModal ? product : null}
        onClose={() => setOpenModal(false)}
      />
    </>
  );
};

export default ProductCard;