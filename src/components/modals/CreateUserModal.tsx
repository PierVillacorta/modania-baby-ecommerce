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
    "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all";

  return (
    <dialog id="modal_create_user" className="modal">
      <div className="modal-box bg-white text-taupe-baby rounded-3xl border border-pink-baby/25">
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Crear Nuevo Usuario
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
              placeholder="Nombre completo"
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
              Contraseña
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
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="SELLER">SELLER</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
              Dirección
            </label>
            <input
              type="text"
              value={newUser.address ?? ""}
              onChange={(e) => onChange("address", e.target.value)}
              className={inputClass}
              placeholder="Av. Principal 123"
              maxLength={300}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
                Región
              </label>
              <input
                type="text"
                value={newUser.region ?? ""}
                onChange={(e) => onChange("region", e.target.value)}
                className={inputClass}
                placeholder="Metropolitana"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1">
                Comuna
              </label>
              <input
                type="text"
                value={newUser.commune ?? ""}
                onChange={(e) => onChange("commune", e.target.value)}
                className={inputClass}
                placeholder="Santiago"
                maxLength={100}
                required
              />
            </div>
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
              {creating ? "Guardando..." : "Crear Usuario"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
};