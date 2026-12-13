import type { UserRow } from "../../types/types";

type EditableUserField = "full_name" | "role" | "account_status";

interface UserModalProps {
  selected: UserRow | null;
  saving: boolean;
  onChange: (field: EditableUserField, value: string) => void;
  onSave: () => void;
}

const inputClass =
  "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1";

export const UserModal = ({
  selected,
  saving,
  onChange,
  onSave,
}: UserModalProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving || !selected) return;
    onSave();
  };

  return (
    <dialog id="modal_edit_user" className="modal">
      <div className="modal-box bg-white text-taupe-baby rounded-3xl border border-pink-baby/25">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-baby">
          Usuarios
        </span>
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Editar usuario
        </h3>

        {selected && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="edit-user-name" className={labelClass}>
                Nombre *
              </label>
              <input
                id="edit-user-name"
                value={selected.full_name}
                onChange={(e) => onChange("full_name", e.target.value)}
                maxLength={100}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="edit-user-role" className={labelClass}>
                Rol
              </label>
              <select
                id="edit-user-role"
                value={selected.role}
                onChange={(e) => onChange("role", e.target.value)}
                className={inputClass}
              >
                <option value="ADMIN">Admin</option>
                <option value="SELLER">Seller</option>
                <option value="CUSTOMER">Customer</option>
              </select>
            </div>

            <div>
              <label htmlFor="edit-user-status" className={labelClass}>
                Estado
              </label>
              <select
                id="edit-user-status"
                value={selected.account_status}
                onChange={(e) => onChange("account_status", e.target.value)}
                className={inputClass}
              >
                <option value="ACTIVE">Activo</option>
                <option value="INACTIVE">Inactivo</option>
              </select>
            </div>

            <div className="modal-action flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => {
                  const dialog = document.getElementById(
                    "modal_edit_user",
                  ) as HTMLDialogElement | null;
                  dialog?.close();
                }}
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase text-taupe-baby hover:bg-crema transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide disabled:opacity-50 cursor-pointer transition-colors"
              >
                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit">Cerrar</button>
      </form>
    </dialog>
  );
};