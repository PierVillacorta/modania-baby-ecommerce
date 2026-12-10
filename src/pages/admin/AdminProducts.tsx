import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProductStore } from "../../store/productStore";
import { useAuthStore } from "../../store/authStore";
import { Loading } from "../../components/Loading";
import { ProductModal } from "../../components/modals/ProductModal";
import { cleanProductName, formatCLP } from "../../utils/format";
import type { Product, ProductForm, ProductSize } from "../../types/types";

const emptyForm: ProductForm = {
  product_code: "",
  product_name: "",
  price: 0,
  offer_price: null,
  stock: 0,
  description: "",
  sizes: [{ size_name: "0-3 Meses", stock: 0 }],
  critical_stock: 0,
  image_url: "",
  category_id: 0,
};

export const AdminProducts = () => {
  const {
    products,
    categories,
    loading,
    error,
    fetchProducts,
    fetchCategories,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProductStore();

  const [selected, setSelected] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"edit" | "create">("edit");

  // Estados para campaña masiva Black Friday
  const [promoCategoryId, setPromoCategoryId] = useState<number>(0);
  const [promoPercent, setPromoPercent] = useState<number>(20);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (products.length === 0) fetchProducts();
    if (categories.length === 0) fetchCategories();
  }, [products.length, categories.length, fetchProducts, fetchCategories]);

  const toggleModal = (show: boolean) => {
    const modal = document.getElementById(
      "modal_product"
    ) as HTMLDialogElement | null;
    if (modal) show ? modal.showModal() : modal.close();
  };

  const openEdit = (product: Product) => {
    setMode("edit");
    setSelected(product);
    setForm({
      product_code: product.product_code,
      product_name: product.product_name,
      price: product.price,
      offer_price: product.offer_price ?? null,
      stock: product.stock,
      description: product.description,
      sizes: Array.isArray(product.sizes)
        ? product.sizes.map((s) => ({ ...s }))
        : [],
      critical_stock: product.critical_stock ?? 0,
      image_url: product.image_url,
      category_id: product.category_id,
    });
    toggleModal(true);
  };

  const openCreate = () => {
    setMode("create");
    setSelected(null);
    setForm({
      ...emptyForm,
      sizes: [{ size_name: "0-3 Meses", stock: 0 }],
      category_id: categories[0]?.category_id ?? 0,
    });
    toggleModal(true);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    if (name === "offer_price") {
      setForm((prev) => ({
        ...prev,
        offer_price: value === "" ? null : Number(value),
      }));
      return;
    }

    const isNumericField = [
      "price",
      "stock",
      "critical_stock",
      "category_id",
    ].includes(name);
    setForm((prev) => ({
      ...prev,
      [name]: isNumericField ? (value === "" ? 0 : Number(value)) : value,
    }));
  };

  const handleSizesChange = (sizes: ProductSize[]) => {
    const total = sizes.reduce((acc, s) => acc + (Number(s.stock) || 0), 0);
    setForm((prev) => ({
      ...prev,
      sizes,
      stock: sizes.length > 0 ? total : prev.stock,
    }));
  };

  const handleSave = async () => {
    if (!form.product_code.trim())
      return alert("El código del producto es obligatorio");
    if (!form.product_name.trim()) return alert("El nombre es obligatorio");

    if (
      form.offer_price != null &&
      form.offer_price > 0 &&
      form.offer_price >= form.price
    ) {
      return alert("El precio de oferta debe ser menor al precio normal");
    }

    setSaving(true);
    const result =
      mode === "edit"
        ? await updateProduct(selected!.product_id, form)
        : await createProduct(form);
    setSaving(false);

    if (result.success) toggleModal(false);
    else alert(result.message);
  };

  const handleDelete = async (product: Product) => {
    const displayName = cleanProductName(product.product_name);
    if (confirm(`¿Eliminar ${displayName}?`)) {
      const result = await deleteProduct(product.product_id);
      if (!result.success) {
        alert(result.message);
      }
    }
  };

  const handleApplyBulkOffer = async () => {
    const targets =
      promoCategoryId === 0
        ? products
        : products.filter((p) => p.category_id === promoCategoryId);

    if (targets.length === 0) return;
    const targetLabel =
      promoCategoryId === 0
        ? "TODOS los productos"
        : `la categoría "${
            categories.find((c) => c.category_id === promoCategoryId)
              ?.category_name ?? ""
          }"`;

    if (
      !confirm(
        `¿Aplicar ${promoPercent}% de descuento a ${targetLabel} (${targets.length} productos)?`
      )
    ) {
      return;
    }

    setApplyingPromo(true);
    for (const p of targets) {
      const newOffer = Number((p.price * (1 - promoPercent / 100)).toFixed(2));
      await updateProduct(p.product_id, {
        product_code: p.product_code,
        product_name: p.product_name,
        price: p.price,
        offer_price: newOffer > 0 && newOffer < p.price ? newOffer : null,
        stock: p.stock,
        description: p.description ?? "",
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        critical_stock: p.critical_stock ?? 0,
        image_url: p.image_url ?? "",
        category_id: p.category_id,
      });
    }
    setApplyingPromo(false);
  };

  const handleClearAllOffers = async () => {
    const onSale = products.filter(
      (p) => p.offer_price != null && p.offer_price > 0
    );
    if (onSale.length === 0) return alert("No hay ofertas activas actualmente.");

    if (
      !confirm(
        `¿Quitar el precio de oferta de ${onSale.length} productos y volver a precios normales?`
      )
    ) {
      return;
    }

    setApplyingPromo(true);
    for (const p of onSale) {
      await updateProduct(p.product_id, {
        product_code: p.product_code,
        product_name: p.product_name,
        price: p.price,
        offer_price: null,
        stock: p.stock,
        description: p.description ?? "",
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        critical_stock: p.critical_stock ?? 0,
        image_url: p.image_url ?? "",
        category_id: p.category_id,
      });
    }
    setApplyingPromo(false);
  };

  const activeOffersCount = products.filter(
    (p) =>
      p.offer_price != null && p.offer_price > 0 && p.offer_price < p.price
  ).length;

  if (loading) return <Loading />;
  if (error) return <p className="text-red-600 font-semibold p-4">{error}</p>;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-baby text-2xl sm:text-3xl font-bold text-taupe-dark">
            Productos
          </h1>
          <p className="text-sm text-taupe-baby/75">
            {isAdmin
              ? "Gestión del inventario por talla y precios de oferta"
              : "Consulta del inventario"}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreate}
            className="rounded-full bg-taupe-baby px-6 py-3 text-xs md:text-sm font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark transition-colors cursor-pointer shadow-xs w-full sm:w-auto"
          >
            + Nuevo producto
          </button>
        )}
      </div>

      {/* Barra rápida de Ofertas / Black Friday */}
      {isAdmin && (
        <div className="rounded-3xl border border-pink-baby/35 bg-white p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-taupe-dark text-crema text-[10px] font-black uppercase tracking-wider">
                Campaña / Black Friday
              </span>
              <span className="text-xs font-bold text-rose-600 price-tabular">
                {activeOffersCount} en oferta activa
              </span>
            </div>
            <p className="text-xs text-taupe-baby/80 mt-1">
              Aplica descuentos masivos por categoría o desactívalos al terminar el evento.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={promoCategoryId}
              onChange={(e) => setPromoCategoryId(Number(e.target.value))}
              className="rounded-full border border-pink-baby/40 bg-crema/60 px-3.5 py-2 text-xs font-bold text-taupe-dark outline-none"
            >
              <option value={0}>Toda la tienda</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  Solo {c.category_name}
                </option>
              ))}
            </select>

            <select
              value={promoPercent}
              onChange={(e) => setPromoPercent(Number(e.target.value))}
              className="rounded-full border border-pink-baby/40 bg-crema/60 px-3.5 py-2 text-xs font-bold text-taupe-dark outline-none price-tabular"
            >
              {[10, 15, 20, 25, 30, 40, 50].map((pct) => (
                <option key={pct} value={pct}>
                  -{pct}% OFF
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={applyingPromo}
              onClick={handleApplyBulkOffer}
              className="rounded-full bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50"
            >
              {applyingPromo ? "Aplicando..." : "Aplicar oferta"}
            </button>

            {activeOffersCount > 0 && (
              <button
                type="button"
                disabled={applyingPromo}
                onClick={handleClearAllOffers}
                className="rounded-full border border-taupe-baby/30 hover:bg-crema text-taupe-dark px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-50"
              >
                Quitar ofertas
              </button>
            )}
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-pink-baby/25 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-150">
            <thead className="bg-taupe-baby text-crema uppercase text-xs tracking-wider">
              <tr>
                <th className="px-6 py-4">Producto y tallas</th>
                <th className="px-6 py-4">Precio</th>
                <th className="px-6 py-4">Stock total</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-taupe-baby/10">
              {products.map((p) => {
                const isCritical =
                  p.critical_stock !== undefined && p.stock <= p.critical_stock;
                const displayName = cleanProductName(p.product_name);
                const hasOffer =
                  p.offer_price != null &&
                  p.offer_price > 0 &&
                  p.offer_price < p.price;
                const pct = hasOffer
                  ? Math.round(((p.price - p.offer_price!) / p.price) * 100)
                  : 0;

                return (
                  <tr
                    key={p.product_id}
                    className="hover:bg-crema/60 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image_url.split(",")[0]}
                          alt={displayName}
                          className="h-11 w-11 rounded-xl object-cover shrink-0 bg-crema border border-pink-baby/20"
                        />
                        <div>
                          <p className="font-bold text-taupe-dark line-clamp-1">
                            {displayName}
                          </p>
                          <p className="text-xs text-taupe-baby/60">
                            {p.product_code}
                          </p>
                          {Array.isArray(p.sizes) && p.sizes.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {p.sizes.map((s) => (
                                <span
                                  key={s.size_name}
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold price-tabular ${
                                    s.stock <= 0
                                      ? "bg-red-100 text-red-700"
                                      : "bg-pink-hover/25 text-taupe-dark"
                                  }`}
                                >
                                  {s.size_name}: {s.stock}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap price-tabular">
                      {hasOffer ? (
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-rose-600">
                              {formatCLP(Number(p.offer_price))}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">
                              -{pct}%
                            </span>
                          </div>
                          <span className="text-xs line-through text-taupe-baby/50">
                            {formatCLP(Number(p.price))}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold text-taupe-dark">
                          {formatCLP(Number(p.price))}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold price-tabular">
                      {p.stock}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          isCritical
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {isCritical ? "⚠️ Crítico" : "OK"}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex justify-end gap-3">
                      {isAdmin ? (
                        <>
                          <button
                            onClick={() => openEdit(p)}
                            className="text-pink-baby hover:text-taupe-dark font-bold text-xs uppercase cursor-pointer transition-colors"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(p)}
                            className="text-red-500 hover:text-red-700 font-bold text-xs uppercase cursor-pointer transition-colors"
                          >
                            Eliminar
                          </button>
                        </>
                      ) : (
                        <Link
                          to={`/product/${p.product_id}`}
                          className="text-pink-baby hover:text-taupe-dark font-bold text-xs uppercase transition-colors"
                        >
                          Ver detalle
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isAdmin && (
        <ProductModal
          mode={mode}
          form={form}
          categories={categories}
          saving={saving}
          onChange={handleChange}
          onSizesChange={handleSizesChange}
          onSave={handleSave}
        />
      )}
    </div>
  );
};