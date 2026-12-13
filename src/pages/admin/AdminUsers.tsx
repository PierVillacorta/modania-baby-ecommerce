import { useEffect, useState } from "react";
import { Loading } from "../../components/Loading";
import { UserModal } from "../../components/modals/UserModal";
import { CreateUserModal } from "../../components/modals/CreateUserModal";
import { useUserStore } from "../../store/usersStore";
import type { NewUserPayload, UserRow } from "../../types/types";

const defaultNewUser: NewUserPayload = {
  full_name: "",
  email: "",
  password: "",
  role: "CUSTOMER",
  address: "",
  region: "",
  commune: "",
};

export const AdminUsers = () => {
  const {
    deleteUser,
    fetchUsers,
    updateUser,
    createUser,
    error,
    loading,
    users,
  } = useUserStore();

  const [form, setForm] = useState(defaultNewUser);
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleModal = (id: string, open: boolean) => {
    const el = document.getElementById(id) as HTMLDialogElement | null;
    if (el) open ? el.showModal() : el.close();
  };

  const openCreate = () => {
    setForm(defaultNewUser);
    toggleModal("modal_create_user", true);
  };

  const openEdit = (user: UserRow) => {
    setSelected(user);
    toggleModal("modal_edit_user", true);
  };

  const handleCreate = async () => {
    if (!form.full_name.trim() || !form.email.trim() || !form.password.trim()) {
      return alert("Todos los campos son obligatorios");
    }
    setIsSubmitting(true);
    const result = await createUser(form);
    setIsSubmitting(false);

    if (result.success) {
      toggleModal("modal_create_user", false);
      setForm(defaultNewUser);
    } else {
      alert(result.message);
    }
  };

  const handleEditSave = async () => {
    if (!selected) return;
    setIsSubmitting(true);
    const result = await updateUser(selected.user_id, {
      full_name: selected.full_name,
      role: selected.role,
      account_status: selected.account_status,
    });
    setIsSubmitting(false);

    if (result.success) {
      toggleModal("modal_edit_user", false);
      setSelected(null);
    } else {
      alert(result.message);
    }
  };

  const handleDelete = async (user: UserRow) => {
    if (confirm(`¿Eliminar al usuario ${user.full_name}?`)) {
      const result = await deleteUser(user.user_id);
      if (!result.success) {
        alert(result.message);
      }
    }
  };

  if (loading) return <Loading />;
  if (error) return <p className="text-red-600 font-semibold">{error}</p>;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif-baby text-3xl font-bold text-taupe-dark mb-1">
            Usuarios
          </h1>
          <p className="text-sm text-taupe-baby/75">
            Gestión de clientes y vendedores del sistema
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-full bg-taupe-baby px-6 py-3 text-xs md:text-sm font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark transition-colors cursor-pointer shadow-xs w-full sm:w-auto"
        >
          + Nuevo usuario
        </button>
      </div>

      <div className="rounded-3xl border border-pink-baby/25 bg-white shadow-xs overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-taupe-baby text-crema uppercase text-xs tracking-wider">
            <tr>
              {["ID", "Nombre", "Email", "Rol", "Estado", "Acciones"].map(
                (h) => (
                  <th key={h} className="px-6 py-4 text-left">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-taupe-baby/10">
            {users
              .filter((u) => u.role !== "ADMIN")
              .map((u) => (
                <tr
                  key={u.user_id}
                  className="hover:bg-crema/60 transition-colors"
                >
                  <td className="px-6 py-4 text-taupe-baby/60 font-semibold price-tabular">
                    #{u.user_id}
                  </td>
                  <td className="px-6 py-4 font-bold text-taupe-dark">
                    {u.full_name}
                  </td>
                  <td className="px-6 py-4 text-taupe-baby/75">{u.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                        u.role === "SELLER"
                          ? "bg-pink-hover/30 text-taupe-dark"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                        u.account_status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.account_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
                      className="text-pink-baby hover:text-taupe-dark font-bold text-xs uppercase cursor-pointer transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u)}
                      className="text-red-500 hover:text-red-700 font-bold text-xs uppercase cursor-pointer transition-colors"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <UserModal
        selected={selected}
        saving={isSubmitting}
        onChange={(field, val) =>
          selected && setSelected({ ...selected, [field]: val })
        }
        onSave={handleEditSave}
      />

      <CreateUserModal
        newUser={form}
        creating={isSubmitting}
        onChange={(field, val) =>
          setForm((prev) => ({ ...prev, [field]: val }))
        }
        onClose={() => toggleModal("modal_create_user", false)}
        onCreate={handleCreate}
      />
    </>
  );
};