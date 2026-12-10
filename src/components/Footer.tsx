import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import logo from "/logo.jpeg";

export const Footer = () => {
  const { user } = useAuthStore();
  const isStaff = user?.role === "ADMIN" || user?.role === "SELLER";

  const styleLink =
    "link link-hover text-taupe-baby/90 hover:text-taupe-dark transition-colors font-medium";

  return (
    <footer className="bg-pink-hover text-taupe-baby border-t border-taupe-baby/15">
      {/* Sección Principal */}
      <div className="footer sm:footer-horizontal max-w-10/12 mx-auto px-4 sm:px-6 lg:px-8 py-10 gap-8">
        {/* Marca y Descripción */}
        <aside className="space-y-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-crema shadow-xs bg-crema shrink-0">
              <img
                src={logo}
                alt="Modania Baby"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif-baby text-2xl font-bold text-taupe-baby tracking-wide">
                Modania
              </span>
              <span className="text-[11px] italic tracking-[0.25em] text-taupe-baby/90 font-semibold mt-0.5">
                ♥ baby ♥
              </span>
            </div>
          </Link>
          <p className="text-sm text-taupe-baby/85 max-w-xs leading-relaxed">
            Prendas suaves, cómodas y llenas de ternura pensadas para acompañar cada etapa de tu bebé. Envíos a todo el Perú por Shalom.
          </p>
        </aside>

        {/* Secciones */}
        <nav className="flex flex-col space-y-1.5">
          <h6 className="footer-title text-taupe-dark uppercase text-xs font-extrabold tracking-widest opacity-100 mb-1">
            Tienda
          </h6>
          <Link to="/" className={styleLink}>
            Inicio
          </Link>
          <Link to="/categories" className={styleLink}>
            Categorías
          </Link>
          <Link to="/offers" className={styleLink}>
            Ofertas
          </Link>
          <Link to="/blogs" className={styleLink}>
            Blog y Consejos
          </Link>
        </nav>

        {/* Información */}
        <nav className="flex flex-col space-y-1.5">
          <h6 className="footer-title text-taupe-dark uppercase text-xs font-extrabold tracking-widest opacity-100 mb-1">
            Información
          </h6>
          <Link to="/about" className={styleLink}>
            Quiénes somos
          </Link>
          <Link to="/cart" className={styleLink}>
            Mi carrito de compras
          </Link>
          <a
            href="https://wa.me/51920383146?text=Hola%20Modania%20Baby,%20quisiera%20consultar%20por%20env%C3%ADos%20Shalom"
            target="_blank"
            rel="noopener noreferrer"
            className={styleLink}
          >
            Envíos a provincias (Shalom)
          </a>
        </nav>

        {/* Contáctanos */}
        <nav className="flex flex-col space-y-2">
          <h6 className="footer-title text-taupe-dark uppercase text-xs font-extrabold tracking-widest opacity-100 mb-1">
            Atención al Cliente
          </h6>
          <a
            href="https://wa.me/51920383146?text=Hola%20Modania%20Baby,%20quisiera%20hacer%20una%20consulta"
            target="_blank"
            rel="noopener noreferrer"
            className="link link-hover text-taupe-baby/90 hover:text-taupe-dark transition-colors flex items-center gap-2 font-medium"
          >
            <span>💬</span> WhatsApp Directo
          </a>
          <a
            href="tel:+51920383146"
            className="link link-hover text-taupe-baby/90 hover:text-taupe-dark transition-colors flex items-center gap-2 font-medium"
          >
            <span>📞</span> +51 920 383 146
          </a>
          <a
            href="mailto:contacto@modaniababy.com"
            className="link link-hover text-taupe-baby/90 hover:text-taupe-dark transition-colors flex items-center gap-2 font-medium"
          >
            <span>✉️</span> contacto@modaniababy.com
          </a>
        </nav>
      </div>

      {/* Franja Inferior Legal, Medios de Pago y Acceso Admin Discreto */}
      <div className="bg-taupe-baby text-crema/90 text-xs py-3.5 px-4">
        <div className="max-w-10/12 mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} <strong>Modania Baby Perú</strong> · Todos los derechos reservados.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="opacity-85">Pagos vía</span>
            <span className="px-2.5 py-0.5 rounded-full bg-crema text-taupe-baby font-bold tracking-wide">
              Yape · Plin · Shalom
            </span>
            <span className="opacity-40">|</span>
            <Link
              to={isStaff ? "/admin" : "/login"}
              className="text-crema/65 hover:text-crema underline-offset-2 hover:underline transition-colors text-[11px]"
            >
              {isStaff ? "Panel Admin" : "Acceso Administración"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};