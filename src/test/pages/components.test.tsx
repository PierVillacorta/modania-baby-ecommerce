import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { Navbar } from "../../components/Navbar";
import Layout from "../../components/Layout";
import { Loading } from "../../components/Loading";
import NotFoundPage from "../../components/NotFoundPage";
import ProductCard from "../../components/ProductCard";
import { Dashboard } from "../../components/Dashboard";
import { RequireRole } from "../../components/RequireRole";
import { OrderStatusBadge } from "../../components/OrderStatusBadge";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import { useProductStore } from "../../store/productStore";
import { makeProduct, makeUser, renderWithRouter } from "../helpers";

describe("Navbar", () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, token: null });
  });

  it("sin sesión muestra enlaces públicos, Login y Registrarse", () => {
    renderWithRouter(<Navbar />);
    expect(screen.getByRole("link", { name: /categorías/i })).toHaveAttribute(
      "href",
      "/categories",
    );
    expect(screen.getByRole("link", { name: /ofertas/i })).toHaveAttribute("href", "/offers");
    expect(screen.getByRole("link", { name: /carrito/i })).toHaveAttribute("href", "/cart");
    expect(screen.getByRole("link", { name: /login/i })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("link", { name: /ordenes|órdenes/i })).not.toBeInTheDocument();
  });

  it("con CUSTOMER muestra saludo y Órdenes, y oculta Admin", () => {
    useAuthStore.setState({ user: makeUser({ role: "CUSTOMER", full_name: "Ana" }) });
    renderWithRouter(<Navbar />);
    expect(screen.getByText(/Ana/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ordenes|órdenes/i })).toHaveAttribute(
      "href",
      "/my-orders",
    );
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
  });

  it("con ADMIN y SELLER muestra acceso al panel", () => {
    useAuthStore.setState({ user: makeUser({ role: "ADMIN" }) });
    const { unmount } = renderWithRouter(<Navbar />);
    expect(screen.getByRole("link", { name: /admin/i })).toHaveAttribute("href", "/admin");
    unmount();

    useAuthStore.setState({ user: makeUser({ role: "SELLER" }) });
    renderWithRouter(<Navbar />);
    expect(screen.getByRole("link", { name: /panel/i })).toHaveAttribute("href", "/admin/orders");
  });

  it("'Salir' ejecuta logout", async () => {
    useAuthStore.setState({ user: makeUser({ role: "ADMIN" }), token: "t" });
    renderWithRouter(<Navbar />);
    await userEvent.click(screen.getByRole("button", { name: /^salir$/i }));
    expect(useAuthStore.getState().user).toBeNull();
  });
});

describe("RequireRole", () => {
  it("permite acceso a roles autorizados y redirige a los demás", () => {
    useAuthStore.setState({ user: makeUser({ role: "SELLER" }) });
    renderWithRouter(
      <Routes>
        <Route element={<RequireRole roles={["ADMIN"]} redirectTo="/admin" />}>
          <Route path="/admin/users" element={<p>usuarios-privado</p>} />
        </Route>
        <Route path="/admin" element={<p>panel-vendedor</p>} />
      </Routes>,
      "/admin/users",
    );
    expect(screen.getByText("panel-vendedor")).toBeInTheDocument();
    expect(screen.queryByText("usuarios-privado")).not.toBeInTheDocument();
  });
});

describe("Layout, Footer, Loading, NotFoundPage y OrderStatusBadge", () => {
  it("renderiza Layout completo y estados visuales", () => {
    renderWithRouter(
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<p>contenido-hijo</p>} />
        </Route>
      </Routes>,
    );
    expect(screen.getByText("contenido-hijo")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent(/modania baby/i);

    const { container } = render(<Loading />);
    expect(container.querySelector(".loading")).toBeInTheDocument();

    render(<OrderStatusBadge status="PAID" />);
    expect(screen.getByText(/pagada/i)).toBeInTheDocument();

    renderWithRouter(<NotFoundPage />);
    expect(screen.getByText("404")).toBeInTheDocument();
  });
});

describe("ProductCard", () => {
  const product = makeProduct({
    product_id: 3,
    product_code: "VES-001",
    product_name: "Vestido Maxilazo Perlas",
    price: 29990,
    stock: 1,
    sizes: [{ product_size_id: 1, size_name: "Talla Única", stock: 1 }],
    description: "Vestido elegante para bebé",
  });

  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ cart: [] });
  });

  it("formatea precio en CLP, abre vista rápida y agrega al carrito", async () => {
    renderWithRouter(<ProductCard product={product} />);
    expect(screen.getByText("$29.990")).toBeInTheDocument();
    expect(screen.getByText(/¡últimas 1 unid\.!/i)).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Vestido Maxilazo Perlas");

    await userEvent.click(screen.getByRole("button", { name: /ver detalle/i }));
    const addBtn = screen.getByRole("button", { name: /añadir al carrito/i });
    await userEvent.click(addBtn);

    expect(useCartStore.getState().cart[0].amount).toBe(1);
    expect(screen.getByRole("button", { name: /talla agotada/i })).toBeDisabled();
  });
});
describe("Dashboard", () => {
  it("muestra métricas y alerta de stock crítico", () => {
    useProductStore.setState({
      products: [
        makeProduct({ product_id: 1, product_name: "Body Algodón", stock: 2, critical_stock: 5 }),
        makeProduct({ product_id: 2, product_name: "Conjunto Ternura", stock: 50, critical_stock: 5 }),
      ],
      categories: [{ category_id: 2, category_name: "Bodies" }],
      fetchProducts: vi.fn(),
      fetchCategories: vi.fn(),
    });
    renderWithRouter(<Dashboard />);
    expect(screen.getByText("Prendas y artículos").previousElementSibling).toHaveTextContent("2");
    expect(screen.getByText("Stock crítico").previousElementSibling).toHaveTextContent("1");
    expect(screen.getByText(/stock: 2 \(mínimo: 5\)/i)).toBeInTheDocument();
  });
});
