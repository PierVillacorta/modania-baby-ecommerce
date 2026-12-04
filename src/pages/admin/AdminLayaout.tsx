import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import type { UserRole } from "../../types/types";

type MenuItem = { to: string; label: string; icon: string; roles: UserRole[] };

// Cada opción declara qué roles la ven: el vendedor solo recibe Órdenes y Productos
const menu: MenuItem[] = [
  { to: "/admin", label: "Dashboard", icon: "📊", roles: ["ADMIN"] },
  { to: "/admin/orders", label: "Órdenes", icon: "🧾", roles: ["ADMIN", "SELLER"] },
  { to: "/admin/products", label: "Productos", icon: "👶", roles: ["ADMIN", "SELLER"] },
  { to: "/admin/categories", label: "Categorías", icon: "🗂️", roles: ["ADMIN"] },
  { to: "/admin/users", label: "Usuarios", icon: "👥", roles: ["ADMIN"] },
];

export const AdminLayout = () => {
  const { user } = useAuthStore();

  // Solo personal de la tienda entra al panel; el cliente vuelve a la tienda
  if (!user || (user.role !== "ADMIN" && user.role !== "SELLER")) {
    return <Navigate to="/" replace />;
  }

  const items = menu.filter((item) => item.roles.includes(user.role));

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-crema text-taupe-baby">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-taupe-baby text-crema flex flex-col shrink-0 shadow-sm">
        <div className="p-6 border-b border-crema/15">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-pink-hover mb-1">
            Panel Modania Baby
          </p>
          <h1 className="font-serif-baby text-2xl font-bold text-crema">
            {user.role === "ADMIN" ? "Administrador" : "Vendedor"}
          </h1>
        </div>
        <nav className="flex p-4 flex-row md:flex-col gap-1.5 overflow-x-auto">
          {items.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold
                transition-all duration-200 cursor-pointer whitespace-nowrap
                ${
                  isActive
                    ? "bg-pink-baby text-white shadow-xs"
                    : "text-crema/80 hover:bg-taupe-dark hover:text-crema"
                }`
              }
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};