import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useProductStore } from "../store/productStore";

export const Dashboard = () => {
  const { products, categories, fetchProducts, fetchCategories } =
    useProductStore();

  useEffect(() => {
    if (products.length === 0) fetchProducts();
    if (categories.length === 0) fetchCategories();
  }, [products.length, categories.length, fetchProducts, fetchCategories]);

  const lowStock = products.filter(
    (p) => p.critical_stock !== undefined && p.stock <= p.critical_stock
  );

  const stats = [
    {
      label: "Prendas y artículos",
      value: products.length,
      icon: "👶",
      to: "/admin/products",
    },
    {
      label: "Categorías",
      value: categories.length,
      icon: "🗂️",
      to: "/admin/products",
    },
    {
      label: "Stock crítico",
      value: lowStock.length,
      icon: "⚠️",
      to: "/admin/products",
    },
  ];

  return (
    <div className="text-taupe-baby">
      <h1 className="font-serif-baby text-3xl font-bold text-taupe-dark mb-1">
        Dashboard Modania Baby
      </h1>
      <p className="text-sm text-taupe-baby/75 mb-8">
        Resumen general de inventario y categorías
      </p>

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {stats.map(({ label, value, icon, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-3xl border border-pink-baby/25 bg-white p-6 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300"
          >
            <div className="text-4xl mb-3">{icon}</div>
            <p className="text-3xl font-extrabold text-taupe-dark">{value}</p>
            <p className="text-xs font-bold text-taupe-baby/70 uppercase tracking-wider mt-1">
              {label}
            </p>
          </Link>
        ))}
      </div>

      {/* Productos con stock crítico */}
      {lowStock.length > 0 && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-serif-baby text-lg font-bold text-red-700 mb-4">
            ⚠️ Artículos con stock crítico
          </h2>
          <ul className="flex flex-col gap-2.5">
            {lowStock.map((p) => (
              <li
                key={p.product_id}
                className="flex justify-between text-sm text-red-700 border-b border-red-200/60 pb-2 last:border-none last:pb-0"
              >
                <span className="font-medium">{p.product_name}</span>
                <span className="font-bold">
                  Stock: {p.stock} (mínimo: {p.critical_stock})
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};