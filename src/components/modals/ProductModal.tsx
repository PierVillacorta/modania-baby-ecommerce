import { useRef, useState } from "react";
import type { ProductForm, Category, ProductSize } from "../../types/types";

type ProductModalProps = {
  mode: "create" | "edit";
  form: ProductForm;
  categories: Category[];
  saving: boolean;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  onSizesChange: (sizes: ProductSize[]) => void;
  onSave: () => void;
};

const PRESET_SIZES_BY_CATEGORY: Record<string, string[]> = {
  zapatos: ["11 cm", "12 cm", "13 cm", "11 cm (0-6M)", "12 cm (6-11M)"],
  accesorios: ["Talla Única", "Talla Única (0-18M)"],
  default: [
    "0-3 Meses",
    "3-6 Meses",
    "6-12 Meses",
    "12-18 Meses",
    "18-24 Meses",
  ],
};

const DISCOUNT_PRESETS = [10, 15, 20, 30];

export const ProductModal = ({
  mode,
  form,
  categories,
  saving,
  onChange,
  onSizesChange,
  onSave,
}: ProductModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [customSize, setCustomSize] = useState("");

  const inputClass =
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-4 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all";

  const activeSizes = Array.isArray(form.sizes) ? form.sizes : [];
  const hasSizes = activeSizes.length > 0;
  const totalSizeStock = activeSizes.reduce(
    (acc, item) => acc + (Number(item.stock) || 0),
    0
  );

  const hasValidOffer =
    form.offer_price != null &&
    form.offer_price > 0 &&
    form.price > 0 &&
    form.offer_price < form.price;

  const discountPct = hasValidOffer
    ? Math.round(((form.price - form.offer_price!) / form.price) * 100)
    : 0;

  const currentCategoryName =
    categories
      .find((c) => c.category_id === form.category_id)
      ?.category_name.toLowerCase() ?? "";

  const presetSizes = currentCategoryName.includes("zapato")
    ? PRESET_SIZES_BY_CATEGORY.zapatos
    : currentCategoryName.includes("accesorio")
      ? PRESET_SIZES_BY_CATEGORY.accesorios
      : PRESET_SIZES_BY_CATEGORY.default;

  const applyDiscountPercent = (pct: number) => {
    if (!form.price || form.price <= 0) return;
    const discounted = Math.max(0, Math.round(form.price * (1 - pct / 100)));
    onChange({
      target: { name: "offer_price", value: String(discounted) },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const clearOffer = () => {
    onChange({
      target: { name: "offer_price", value: "" },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const addSizeOption = (sizeName: string) => {
    const clean = sizeName.trim().replace(/,/g, "");
    if (!clean) return;

    const alreadyExists = activeSizes.some(
      (s) => s.size_name.toLowerCase() === clean.toLowerCase()
    );
    if (alreadyExists) return;

    onSizesChange([...activeSizes, { size_name: clean, stock: 1 }]);
  };

  const updateSizeStock = (index: number, rawValue: string) => {
    const parsed = rawValue === "" ? 0 : Math.max(0, Math.floor(Number(rawValue)));
    const updated = activeSizes.map((item, idx) =>
      idx === index ? { ...item, stock: parsed } : item
    );
    onSizesChange(updated);
  };

  const removeSize = (index: number) => {
    const updated = activeSizes.filter((_, idx) => idx !== index);
    onSizesChange(updated);
  };

  const handleAddCustomSize = () => {
    addSizeOption(customSize);
    setCustomSize("");
  };

  return (
    <dialog
      ref={dialogRef}
      id="modal_product"
      className="modal"
      role="dialog"
      aria-labelledby="product-modal-title"
    >
      <div className="modal-box bg-white text-taupe-baby max-w-xl rounded-3xl border border-pink-baby/25">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-baby">
          Inventario
        </span>
        <h3
          id="product-modal-title"
          className="font-serif-baby font-bold text-xl text-taupe-dark mb-5"
        >
          {mode === "create" ? "Nuevo producto" : "Editar producto"}
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (saving) return;
            onSave();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="product_code"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Código *
              </label>
              <input
                id="product_code"
                type="text"
                name="product_code"
                value={form.product_code}
                onChange={onChange}
                placeholder="Ej: MB-001"
                required
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="product_name"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Nombre *
              </label>
              <input
                id="product_name"
                type="text"
                name="product_name"
                value={form.product_name}
                onChange={onChange}
                placeholder="Ej: Vestido pañalero blanco"
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Precio normal + Precio oferta */}
          <div className="rounded-2xl border border-pink-baby/30 bg-pink-hover/10 p-3.5 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="price"
                  className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
                >
                  Precio normal (CLP) *
                </label>
                <input
                  id="price"
                  type="number"
                  name="price"
                  min="0"
                  step="1"
                  value={form.price === 0 ? "" : form.price}
                  onChange={onChange}
                  onFocus={(e) => e.target.select()}
                  placeholder="0"
                  required
                  className={`${inputClass} bg-white price-tabular`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="offer_price"
                    className="block text-xs font-bold uppercase tracking-wider text-taupe-dark"
                  >
                    Precio oferta (CLP)
                  </label>
                  {hasValidOffer && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black price-tabular">
                      -{discountPct}% OFF
                    </span>
                  )}
                </div>
                <input
                  id="offer_price"
                  type="number"
                  name="offer_price"
                  min="0"
                  step="1"
                  value={form.offer_price ?? ""}
                  onChange={onChange}
                  onFocus={(e) => e.target.select()}
                  placeholder="Sin oferta"
                  className={`${inputClass} bg-white price-tabular`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-bold text-taupe-baby/80 mr-1">
                Descuento rápido:
              </span>
              {DISCOUNT_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  disabled={!form.price || form.price <= 0}
                  onClick={() => applyDiscountPercent(pct)}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-taupe-baby hover:text-crema text-taupe-dark border border-pink-baby/35 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 price-tabular"
                >
                  -{pct}%
                </button>
              ))}
              {form.offer_price != null && form.offer_price > 0 && (
                <button
                  type="button"
                  onClick={clearOffer}
                  className="px-2.5 py-1 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-bold transition-colors cursor-pointer ml-auto"
                >
                  Quitar oferta
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="stock"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Stock total
              </label>
              <input
                id="stock"
                type="number"
                name="stock"
                min="0"
                value={hasSizes ? totalSizeStock : form.stock === 0 ? "" : form.stock}
                onChange={onChange}
                readOnly={hasSizes}
                className={`${inputClass} price-tabular ${
                  hasSizes ? "bg-pink-hover/15 font-bold cursor-not-allowed" : ""
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="critical_stock"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Stock crítico
              </label>
              <input
                id="critical_stock"
                type="number"
                name="critical_stock"
                min="0"
                value={form.critical_stock === 0 ? "" : form.critical_stock}
                onChange={onChange}
                onFocus={(e) => e.target.select()}
                placeholder="0"
                className={`${inputClass} price-tabular`}
              />
            </div>

            <div>
              <label
                htmlFor="category_id"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Categoría *
              </label>
              <select
                id="category_id"
                name="category_id"
                value={form.category_id}
                onChange={onChange}
                required
                className={inputClass}
              >
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Gestión de tallas y stock individual por talla */}
          <div className="rounded-2xl border border-pink-baby/30 bg-crema/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-taupe-dark">
                Inventario por Talla / Medida
              </span>
              <span className="text-[11px] font-bold text-taupe-dark bg-pink-hover/30 px-2.5 py-0.5 rounded-full price-tabular">
                Total: {hasSizes ? totalSizeStock : form.stock} unid.
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {presetSizes.map((preset) => {
                const alreadyAdded = activeSizes.some(
                  (s) => s.size_name.toLowerCase() === preset.toLowerCase()
                );
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addSizeOption(preset)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all border price-tabular ${
                      alreadyAdded
                        ? "bg-taupe-baby/15 text-taupe-baby/50 border-transparent cursor-default"
                        : "bg-white text-taupe-dark border-pink-baby/35 hover:border-taupe-baby cursor-pointer"
                    }`}
                  >
                    {alreadyAdded ? `✓ ${preset}` : `+ ${preset}`}
                  </button>
                );
              })}
            </div>

            {activeSizes.length > 0 && (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {activeSizes.map((item, idx) => (
                  <div
                    key={item.size_name}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white border border-pink-baby/25 px-3 py-1.5"
                  >
                    <span className="text-xs font-bold text-taupe-dark price-tabular truncate">
                      {item.size_name}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="text-[11px] text-taupe-baby/75 font-semibold">
                        Unid:
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.stock}
                        onChange={(e) => updateSizeStock(idx, e.target.value)}
                        onFocus={(e) => e.target.select()}
                        className="w-16 rounded-lg border border-pink-baby/40 bg-crema/50 px-2 py-1 text-center text-xs font-bold text-taupe-dark outline-none focus:bg-white price-tabular"
                      />
                      <button
                        type="button"
                        onClick={() => removeSize(idx)}
                        aria-label={`Quitar ${item.size_name}`}
                        className="h-6 w-6 rounded-full text-red-500 hover:bg-red-50 font-bold text-sm flex items-center justify-center cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-0.5">
              <input
                type="text"
                value={customSize}
                onChange={(e) => setCustomSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomSize();
                  }
                }}
                placeholder="Otra medida (ej: 13.5 cm o 2-3 Años)"
                className="flex-1 rounded-full border border-pink-baby/35 bg-white px-3.5 py-1.5 text-xs text-taupe-dark outline-none focus:border-taupe-baby price-tabular"
              />
              <button
                type="button"
                onClick={handleAddCustomSize}
                className="px-3.5 py-1.5 rounded-full bg-pink-hover/35 hover:bg-pink-hover/60 text-taupe-dark text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                + Agregar
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="image_url"
              className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
            >
              URL de imagen
            </label>
            <input
              id="image_url"
              type="text"
              name="image_url"
              value={form.image_url}
              onChange={onChange}
              placeholder="/products/MB-001.jpg"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
            >
              Descripción
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={onChange}
              rows={2}
              placeholder="Material, detalles, cuidados..."
              className="w-full rounded-2xl border border-pink-baby/35 bg-crema/50 px-4 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all resize-none"
            />
          </div>

          <div className="modal-action flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="px-5 py-2.5 rounded-full text-xs font-bold uppercase text-taupe-baby hover:bg-crema transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide disabled:opacity-50 cursor-pointer transition-colors"
            >
              {saving
                ? "Guardando..."
                : mode === "create"
                  ? "Crear producto"
                  : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}