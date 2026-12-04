interface CategoryModalProps {
  editName: string;
  saving: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
}

export const CategoryModal = ({
  editName,
  saving,
  onChange,
  onSave,
}: CategoryModalProps) => {
  return (
    <dialog id="modal_edit_cat" className="modal">
      <div className="modal-box bg-white text-taupe-baby rounded-3xl border border-pink-baby/25">
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Editar categoría
        </h3>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1.5">
            Nombre *
          </label>
          <input
            value={editName}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-3 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all"
          />
        </div>
        <div className="modal-action mt-6">
          <form method="dialog">
            <button className="px-5 py-2.5 rounded-full text-xs font-bold uppercase text-taupe-baby hover:bg-crema transition-colors cursor-pointer mr-2">
              Cancelar
            </button>
          </form>
          <button
            onClick={onSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide disabled:opacity-50 cursor-pointer transition-colors"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>Cerrar</button>
      </form>
    </dialog>
  );
};