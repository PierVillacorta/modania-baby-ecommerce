import { useEffect, useState } from "react";
import { useProductStore } from "../../store/productStore";
import { Loading } from "../../components/Loading";
import { CategoryModal } from "../../components/modals/CategoryModal";
import type { Category } from "../../types/types";

export const AdminCategories = () => {
  const {
    categories,
    loading,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useProductStore();
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [feedback, setFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFeedback({ success: false, message: "El nombre es obligatorio" });
      return;
    }

    setSaving(true);
    setFeedback(null);
    const result = await createCategory(newName.trim());
    setSaving(false);

    if (result.success) {
      setNewName("");
    }
    setFeedback(result);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar esta categoría?")) return;
    const result = await deleteCategory(id);
    if (!result.success) {
      alert(result.message);
    }
  };

  const handleEditOpen = (cat: Category) => {
    setEditing(cat);
    setEditName(cat.category_name);
    (
      document.getElementById("modal_edit_cat") as HTMLDialogElement
    )?.showModal();
  };

  const handleEditSave = async () => {
    if (!editing || !editName.trim()) return;
    setSaving(true);
    const result = await updateCategory(editing.category_id, editName.trim());
    setSaving(false);
    if (result.success) {
      (document.getElementById("modal_edit_cat") as HTMLDialogElement)?.close();
    } else {
      alert(result.message);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="font-serif-baby text-3xl font-bold text-taupe-dark mb-1">
        Categorías
      </h1>
      <p className="text-sm text-taupe-baby/75 mb-8">
        Gestión de categorías y tallas de Modania Baby
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Formulario nueva categoría */}
        <div className="rounded-3xl border border-pink-baby/25 bg-white p-6 md:p-8 shadow-xs h-fit">
          <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-5">
            Nueva categoría
          </h2>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="new-category-name"
                className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1.5"
              >
                Nombre *
              </label>
              <input
                id="new-category-name"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setFeedback(null);
                }}
                placeholder="Ej: Vestidos 0-6M"
                className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all duration-300"
              />
            </div>
            {feedback && (
              <p
                className={`text-xs font-bold py-2 px-3 rounded-xl ${
                  feedback.success
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                {feedback.message}
              </p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-taupe-baby px-5 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema transition-all duration-300 hover:bg-taupe-dark shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Guardando..." : "Crear categoría"}
            </button>
          </form>
        </div>

        {/* Listado con edición y eliminación */}
        <div className="rounded-3xl border border-pink-baby/25 bg-white p-6 md:p-8 shadow-xs">
          <h2 className="font-serif-baby text-lg font-bold text-taupe-dark mb-5">
            Categorías actuales
            <span className="ml-2 text-xs font-semibold text-taupe-baby/60 price-tabular">
              ({categories.length})
            </span>
          </h2>
          <ul className="flex flex-col gap-2.5">
            {categories.map((cat) => (
              <li
                key={cat.category_id}
                className="flex items-center justify-between rounded-2xl bg-crema/70 px-5 py-3.5 border border-pink-baby/20"
              >
                <span className="font-bold text-sm text-taupe-dark">
                  {cat.category_name}
                </span>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleEditOpen(cat)}
                    className="text-pink-baby hover:text-taupe-dark font-bold text-xs uppercase transition-colors cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.category_id)}
                    className="text-red-500 hover:text-red-700 font-bold text-xs uppercase transition-colors cursor-pointer"
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <CategoryModal
        editName={editName}
        saving={saving}
        onChange={setEditName}
        onSave={handleEditSave}
      />
    </div>
  );
};