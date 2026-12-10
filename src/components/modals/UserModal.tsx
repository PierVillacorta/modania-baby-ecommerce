import type { UserRow } from "../../types/types";

interface UserModalProps {
  selected: UserRow | null;
  saving: boolean;
  onChange: (field: keyof UserRow, value: string) => void;
  onSave: () => void;
}

export const UserModal = ({
  selected,
  saving,
  onChange,
  onSave,
}: UserModalProps) => {
  const inputClass =
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-2.5 text-sm text-taupe-dark outline-none  focus:border-taupe-baby focus:bg-white transition-all";

  return (
    <dialog id="modal_edit_user" className="modal">
      <div className="modal-box bg-white text-taupe-baby max-w-md rounded-3xl border border-pink-baby/25">
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Editar Acceso
        </h3>

        {selected && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
                Nombre
              </label>
              <input
                value={selected.full_name}
                onChange={(e) => onChange("full_name", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
                Rol
              </label>
              <select
                value={selected.role}
                onChange={(e) => onChange("role", e.target.value)}
                className={inputClass}
              >
                <option value="SELLER">Vendedor (SELLER)</option>
                <option value="ADMIN">Administrador (ADMIN)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
                Estado
              </label>
              <select
                value={selected.account_status}
                onChange={(e) => onChange("account_status", e.target.value)}
                className={inputClass}
              >
                <option value="ACTIVE">Activo</option>
                <option value="INACTIVE">Inactivo</option>
              </select>
            </div>
          </div>
        )}

        <div className="modal-action mt-6 flex justify-end gap-2">
          <form method="dialog">
            <button className="px-5 py-2.5 rounded-full text-xs font-bold uppercase text-taupe-baby hover:bg-crema transition-colors cursor-pointer">
              Cancelar
            </button>
          </form>
          <button
            onClick={onSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide disabled:opacity-50 cursor-pointer transition-colors"
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>Cerrar</button>
      </form>
    </dialog>
  );
};