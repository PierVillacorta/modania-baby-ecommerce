import {  screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { AdminLayout } from "../../pages/admin/AdminLayaout";
import { AdminHome } from "../../pages/admin/AdminHome";
import { AdminProducts } from "../../pages/admin/AdminProducts";
import { AdminUsers } from "../../pages/admin/AdminUsers";
import { AdminCategories } from "../../pages/admin/AdminCategories";
import { AdminOrders } from "../../pages/admin/AdminOrders";
import { useAuthStore } from "../../store/authStore";
import { useProductStore } from "../../store/productStore";
import { useUserStore } from "../../store/usersStore";
import { useOrderStore } from "../../store/orderStore";
import { makeOrderSummary, makeProduct, makeUser, renderWithRouter } from "../helpers";

const admin = makeUser({ user_id: 1, full_name: "Jefa Admin", role: "ADMIN" });
const seller = makeUser({ user_id: 2, full_name: "Beto Vendedor", role: "SELLER" });

describe("AdminLayout y AdminHome", () => {
  beforeEach(() => useAuthStore.setState({ user: null, token: null }));

  it("bloquea a CUSTOMER y muestra menú según rol", () => {
    useAuthStore.setState({ user: makeUser({ role: "CUSTOMER" }) });
    const { unmount } = renderWithRouter(
      <Routes>
        <Route path="/admin" element={<AdminLayout />} />
      </Routes>,
      "/admin",
    );
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/);
    unmount();

    useAuthStore.setState({ user: seller });
    renderWithRouter(
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="orders" element={<p>vista-ordenes</p>} />
        </Route>
      </Routes>,
      "/admin",
    );
    expect(screen.getByRole("heading", { name: /vendedor/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /usuarios/i })).not.toBeInTheDocument();
    expect(screen.getByText("vista-ordenes")).toBeInTheDocument();
  });
});

describe("AdminProducts", () => {
  const cats = [{ category_id: 2, category_name: "Bodies" }];
  const prod = makeProduct({
    product_id: 1,
    product_code: "BOD-001",
    product_name: "Body Algodón Clásico",
    price: 11990,
    stock: 2,
    critical_stock: 5,
    category_id: 2,
  });

  beforeEach(() => {
    useAuthStore.setState({ user: admin });
    useProductStore.setState({
      products: [prod],
      categories: cats,
      loading: false,
      error: null,
      fetchProducts: vi.fn(),
      fetchCategories: vi.fn(),
      createProduct: vi.fn().mockResolvedValue({ success: true, message: "Producto creado" }),
      updateProduct: vi.fn().mockResolvedValue({ success: true, message: "Producto actualizado" }),
      deleteProduct: vi.fn().mockResolvedValue({ success: true, message: "Producto eliminado" }),
    });
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("crea un producto con código, nombre, precio y stock desde el modal", async () => {
    const createMock = useProductStore.getState().createProduct;
    renderWithRouter(<AdminProducts />);

    await userEvent.click(screen.getByRole("button", { name: /\+ nuevo producto/i }));
    await userEvent.type(screen.getByLabelText(/código/i), "BOD-099");
    await userEvent.type(screen.getByLabelText(/nombre/i), "Body Especial Bebé");
    await userEvent.type(screen.getByLabelText(/precio normal/i), "14990");
    await userEvent.type(screen.getByLabelText(/stock total/i), "10");
    await userEvent.click(screen.getByRole("button", { name: /crear producto/i, hidden: true }));

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({
          product_code: "BOD-099",
          product_name: "Body Especial Bebé",
          price: 14990,
          stock: 10,
          category_id: 2,
        }),
      ),
    );
  });
});

describe("AdminCategories", () => {
  it("crea categorías usando createCategory del store", async () => {
    const createCategory = vi.fn().mockResolvedValue({ success: true, message: "Categoría creada" });
    useProductStore.setState({
      categories: [{ category_id: 2, category_name: "Bodies" }],
      loading: false,
      fetchCategories: vi.fn(),
      createCategory,
      updateCategory: vi.fn(),
      deleteCategory: vi.fn(),
    });
    renderWithRouter(<AdminCategories />);

    await userEvent.type(screen.getByPlaceholderText(/ej:/i), "Vestidos");
    await userEvent.click(screen.getByRole("button", { name: /crear categoría/i }));

    expect(createCategory).toHaveBeenCalledWith("Vestidos");
    expect(await screen.findByText("Categoría creada")).toBeInTheDocument();
  });
});

describe("AdminUsers", () => {
  it("oculta ADMIN de la tabla y crea un usuario nuevo", async () => {
    const createUser = vi.fn().mockResolvedValue({ success: true, message: "OK" });
    useUserStore.setState({
      users: [
        {
          user_id: 1,
          full_name: "Jefa Admin",
          email: "admin@modania.com",
          role: "ADMIN",
          account_status: "ACTIVE",
        },
        {
          user_id: 2,
          full_name: "Ana Pérez",
          email: "ana@gmail.com",
          role: "CUSTOMER",
          account_status: "ACTIVE",
        },
      ],
      loading: false,
      error: null,
      fetchUsers: vi.fn(),
      createUser,
      updateUser: vi.fn(),
      deleteUser: vi.fn(),
    });
    renderWithRouter(<AdminUsers />);

    expect(screen.queryByText("Jefa Admin")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /\+ nuevo usuario/i }));
    await userEvent.type(screen.getByPlaceholderText(/nombre/i), "Caro");
    await userEvent.type(screen.getByPlaceholderText(/correo|email|vendedor/i), "caro@modania.com");
    await userEvent.type(screen.getByPlaceholderText(/contraseña|vend1234/i), "vend1234");
    await userEvent.type(screen.getByPlaceholderText(/dirección|calle|av\./i), "Av. Grecia 4500");
    await userEvent.type(screen.getByPlaceholderText(/región|metropolitana/i), "Región Metropolitana");
    await userEvent.type(screen.getByPlaceholderText(/comuna|santiago/i), "Peñalolén");
    await userEvent.click(screen.getByRole("button", { name: /crear usuario/i, hidden: true }));

    await waitFor(() => expect(createUser).toHaveBeenCalledTimes(1));
  });
});

describe("AdminOrders", () => {
  it("filtra órdenes por estado y suma solo las pagadas en el total vendido", async () => {
    useOrderStore.setState({
      orders: [
        makeOrderSummary({ order_id: 1, status: "PAID", total: 25000, customer_name: "Ana" }),
        makeOrderSummary({ order_id: 2, status: "FAILED", total: 40000, customer_name: "Luis" }),
      ],
      loading: false,
      error: null,
      fetchAllOrders: vi.fn(),
    });
    renderWithRouter(<AdminOrders />);

    expect(screen.getAllByText("$25.000").length).toBeGreaterThanOrEqual(2);
    await userEvent.click(screen.getByRole("button", { name: "Pagadas" }));
    expect(screen.queryByText("Luis")).not.toBeInTheDocument();
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });
});