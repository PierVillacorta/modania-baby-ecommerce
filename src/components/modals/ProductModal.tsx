import { useRef } from "react";
import type { ProductForm, Category } from "../../types/types";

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
  onSave: () => void;
};

export const ProductModal = ({
  mode,
  form,
  categories,
  saving,
  onChange,
  onSave,
}: ProductModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const inputClass =
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-4 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all";

  return (
    <dialog
      ref={dialogRef}
      id="modal_product"
      className="modal"
      role="dialog"
      aria-labelledby="product-modal-title"
    >
      <div className="modal-box bg-white text-taupe-baby max-w-lg rounded-3xl border border-pink-baby/25">
        <h3
          id="product-modal-title"
          className="font-serif-baby font-bold text-xl text-taupe-dark mb-5"
        >
          {mode === "create" ? "Nuevo producto" : "Editar producto"}
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="price"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Precio *
              </label>
              <input
                id="price"
                type="number"
                name="price"
                min="0"
                value={form.price === 0 ? "" : form.price}
                onChange={onChange}
                onFocus={(e) => e.target.select()}
                placeholder="0"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="stock"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1"
              >
                Stock *
              </label>
              <input
                id="stock"
                type="number"
                name="stock"
                min="0"
                value={form.stock === 0 ? "" : form.stock}
                onChange={onChange}
                onFocus={(e) => e.target.select()}
                placeholder="0"
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                className={inputClass}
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
              placeholder="https://..."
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
              rows={3}
              placeholder="Talla, medidas, material..."
              className="w-full rounded-2xl border border-pink-baby/35 bg-crema/50 px-4 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all resize-none"
            />
          </div>

          <div className="modal-action flex justify-end gap-2 pt-3">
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
};