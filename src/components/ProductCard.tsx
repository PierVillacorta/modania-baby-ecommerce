import { useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { formatCLP } from "../utils/format";
import type { Product } from "../types/types";

type ProductCardProps = {
  product: Product;
};

const ProductCard = ({ product }: ProductCardProps) => {
  const { cart, addProduct } = useCartStore();
  const [addedMsg, setAddedMsg] = useState<string | null>(null);

  const inCart =
    cart.find((item) => item.product_id === product.product_id)?.amount ?? 0;
  const stockDisponible = product.stock - inCart;

  const handleAdd = () => {
    const res = addProduct(product);
    setAddedMsg(res.message);
    setTimeout(() => setAddedMsg(null), 1500);
  };

  return (
    <div className="group flex flex-col justify-between w-full bg-white rounded-2xl border border-pink-baby/25 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden text-taupe-baby">
      {/* Imagen cuadrada a sangre con scale-105 para recortar bordes oscuros de captura */}
      <Link
        to={`/product/${product.product_id}`}
        className="relative block aspect-square w-full overflow-hidden bg-crema"
      >
        <img
          src={product.image_url.split(",")[0]}
          alt={product.product_name}
          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
        />

        {/* Etiqueta de stock bajo o agotado */}
        {stockDisponible <= 0 ? (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-taupe-dark/90 text-crema text-[11px] font-bold uppercase tracking-wider">
            Agotado
          </span>
        ) : stockDisponible <= 3 ? (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-pink-baby text-white text-[11px] font-bold uppercase tracking-wider shadow-2xs">
            ¡Últimas {stockDisponible} unid.!
          </span>
        ) : null}
      </Link>

      {/* Contenido de la tarjeta */}
      <div className="flex flex-col flex-1 justify-between p-5 space-y-4">
        <div className="space-y-1.5">
          <Link to={`/product/${product.product_id}`}>
            <h2
              title={product.product_name}
              className="font-serif-baby font-bold text-lg text-taupe-dark leading-snug line-clamp-2 hover:text-pink-baby transition-colors"
            >
              {product.product_name}
            </h2>
          </Link>
          <p className="text-xs text-taupe-baby/80 line-clamp-2 leading-relaxed">
            {product.description || "Prenda suave y cómoda para bebé."}
          </p>
        </div>

        {/* Precio + Feedback + Botones */}
        <div className="pt-2 border-t border-taupe-baby/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-xl text-taupe-dark">
              {product.price === 0 ? "GRATIS" : formatCLP(product.price)}
            </span>
            <span className="text-[11px] font-semibold text-taupe-baby/65">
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
              onClick={handleAdd}
              disabled={stockDisponible <= 0}
              className="flex-1 py-2 px-3 rounded-full bg-taupe-baby hover:bg-taupe-dark text-crema text-xs font-bold uppercase transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
            >
              {stockDisponible > 0 ? "+ Añadir" : "Sin stock"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;