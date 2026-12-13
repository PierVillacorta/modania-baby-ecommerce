import type { NewUserPayload } from "../../types/types";

type CreateUserModalProps = {
  newUser: NewUserPayload;
  creating: boolean;
  onChange: (field: string, value: string) => void;
  onClose: () => void;
  onCreate: () => void;
};

const inputClass =
  "w-full rounded-full border border-pink-baby/35 bg-crema/50 px-5 py-2.5 text-sm text-taupe-dark outline-none focus:border-taupe-baby focus:bg-white transition-all";

const labelClass =
  "block text-xs font-bold uppercase tracking-wider text-taupe-dark mb-1";

export const CreateUserModal = ({
  newUser,
  creating,
  onChange,
  onClose,
  onCreate,
}: CreateUserModalProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (creating) return;
    onCreate();
  };

  return (
    <dialog id="modal_create_user" className="modal">
      <div className="modal-box bg-white text-taupe-baby rounded-3xl border border-pink-baby/25">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-baby">
          Administración
        </span>
        <h3 className="font-serif-baby font-bold text-xl text-taupe-dark mb-5">
          Crear Nuevo Usuario
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="create-user-name" className={labelClass}>
              Nombre Completo *
            </label>
            <input
              id="create-user-name"
              type="text"
              value={newUser.full_name}
              onChange={(e) => onChange("full_name", e.target.value)}
              className={inputClass}
              placeholder="Nombre completo"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label htmlFor="create-user-email" className={labelClass}>
              Email *
            </label>
            <input
              id="create-user-email"
              type="email"
              value={newUser.email}
              onChange={(e) => onChange("email", e.target.value)}
              className={inputClass}
              placeholder="vendedor@gmail.com"
              autoComplete="username"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label htmlFor="create-user-password" className={labelClass}>
              Contraseña (4 a 10 caracteres) *
            </label>
            <input
              id="create-user-password"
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
            <label htmlFor="create-user-role" className={labelClass}>
              Rol *
            </label>
            <select
              id="create-user-role"
              value={newUser.role}
              onChange={(e) => onChange("role", e.target.value)}
              className={inputClass}
            >
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="SELLER">SELLER</option>
            </select>
          </div>

          <div>
            <label htmlFor="create-user-address" className={labelClass}>
              Dirección *
            </label>
            <input
              id="create-user-address"
              type="text"
              value={newUser.address ?? ""}
              onChange={(e) => onChange("address", e.target.value)}
              className={inputClass}
              placeholder="Av. Principal 123"
              maxLength={300}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="create-user-region" className={labelClass}>
                Región *
              </label>
              <input
                id="create-user-region"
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
              <label htmlFor="create-user-commune" className={labelClass}>
                Comuna *
              </label>
              <input
                id="create-user-commune"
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