import { Link, NavLink } from "react-router-dom";
import logo from "/logo.jpeg";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";

const linkClass =
  "relative py-1 font-extrabold uppercase text-xs lg:text-sm text-taupe-dark tracking-wider whitespace-nowrap transition-colors duration-300 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2.5px] after:bg-taupe-dark after:rounded-full after:transition-all after:duration-300";

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const isStaff = user?.role === "ADMIN" || user?.role === "SELLER";

  const totalItems = cart.reduce((acc, item) => acc + item.amount, 0);

  const links = [
    { to: "/categories", label: "Categorías" },
    { to: "/offers", label: "Ofertas" },
    { to: "/about", label: "Nosotros" },
    { to: "/blogs", label: "Blog" },
    { to: "/contact", label: "Contacto" },
    ...(user ? [{ to: "/my-orders", label: "Órdenes" }] : []),
    ...(isStaff
      ? [{ to: user.role === "ADMIN" ? "/admin" : "/admin/orders", label: user.role === "ADMIN" ? "Admin" : "Panel" }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-pink-hover/95 backdrop-blur-xs text-taupe-dark shadow-xs border-b border-pink-baby/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between py-3 gap-3 md:gap-2">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-crema shadow-xs bg-crema shrink-0">
            <img
              src={logo}
              alt="Modania Baby"
              className="w-full h-full object-cover object-top scale-125 group-hover:scale-135 transition-transform duration-300"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-serif-baby text-xl lg:text-2xl font-bold text-taupe-dark tracking-wide">
              Modania
            </span>
            <span className="text-[11px] italic tracking-[0.20em] text-taupe-baby font-semibold">
              ♥ baby ♥
            </span>
          </div>
        </Link>

        {/* Links de Navegación Centrales en una sola fila */}
        <nav className="flex-1 flex justify-center px-2">
          <ul className="flex flex-wrap md:flex-nowrap justify-center items-center gap-4 lg:gap-5 xl:gap-7">
            {links.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `${linkClass} ${
                      isActive ? "after:w-full" : "after:w-0 hover:after:w-full"
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sección Derecha: Carrito + Perfil/Auth */}
        <div className="shrink-0 flex items-center gap-3 lg:gap-4">
          <Link
            to="/cart"
            className={`${linkClass} after:w-0 hover:after:w-full flex items-center gap-1.5`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-taupe-dark"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span>Carrito</span>
            {totalItems > 0 && (
              <span className="ml-0.5 px-2 py-0.5 text-[11px] font-extrabold rounded-full bg-taupe-dark text-crema">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2.5">
              <span className="hidden xl:inline-flex text-xs font-bold items-center gap-1 bg-crema/80 text-taupe-dark px-3 py-1.5 rounded-full whitespace-nowrap">
                Hola, {user.full_name.split(" ")[0]} ✨
              </span>
              <button
                className="px-4 py-2 rounded-full font-bold uppercase text-xs bg-taupe-baby text-crema hover:bg-taupe-dark transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
                onClick={logout}
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className={`${linkClass} after:w-0 hover:after:w-full`}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-full bg-taupe-baby text-crema hover:bg-taupe-dark transition-all duration-300 font-bold uppercase text-xs shadow-2xs whitespace-nowrap"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};