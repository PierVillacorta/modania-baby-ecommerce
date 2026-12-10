import type { NewUserPayload } from "../../types/types";

type CreateUserModalProps = {
  newUser: NewUserPayload;
  creating: boolean;
  onChange: (field: string, value: string) => void;
  onClose: () => void;
  onCreate: () => void;
};

export const CreateUserModal = ({
  newUser,
  creating,
  onChange,
  onClose,
  onCreate,
}: CreateUserModalProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate();
  };

  const inputClass =
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-2.5 text-sm text-taupe-dark outline-none  focus:bg-white transition-all";

  return (
    <dialog id="modal_create_user" className="modal">
      <div className="modal-box bg-white text-taupe-baby max-w-md rounded-3xl border border-pink-baby/25">
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Crear Nuevo Acceso
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              value={newUser.full_name}
              onChange={(e) => onChange("full_name", e.target.value)}
              className={inputClass}
              placeholder="Ej: María Pérez"
              maxLength={50}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
              Email
            </label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => onChange("email", e.target.value)}
              className={inputClass}
              placeholder="vendedor@gmail.com"
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
              Contraseña (4 a 10 caracteres)
            </label>
            <input
              type="password"
              value={newUser.password}
              onChange={(e) => onChange("password", e.target.value)}
              className={inputClass}
              placeholder="Ej: vend1234"
              autoComplete="new-password"
              minLength={4}
              maxLength={10}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
              Rol
            </label>
            <select
              value={newUser.role}
              onChange={(e) => onChange("role", e.target.value)}
              className={inputClass}
            >
              <option value="SELLER">Vendedor (SELLER)</option>
              <option value="ADMIN">Administrador (ADMIN)</option>
            </select>
          </div>

          <div className="modal-action flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-bold uppercase text-taupe-baby hover:bg-crema transition-colors cursor-pointer"
              disabled={creating}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark text-xs font-bold uppercase tracking-wide disabled:opacity-50 cursor-pointer transition-colors"
            >
              {creating ? "Guardando..." : "Crear Acceso"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};