import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Login } from "../../pages/Login";
import { Register } from "../../pages/Register";
import { Cart } from "../../pages/Cart";
import { Checkout } from "../../pages/payments/Chekout";
import { PaymentSuccess } from "../../pages/payments/PaymentSucess";
import { PaymentError } from "../../pages/payments/PaymentError";
import { MyOrders } from "../../pages/MyOrders";
import { REGIONS, getCommunes } from "../../data/regions";
import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import { useOrderStore } from "../../store/orderStore";
import { useProductStore } from "../../store/productStore";
import {
  makeCartProduct,
  makeOrder,
  makeOrderSummary,
  makeUser,
  renderWithRouter,
} from "../helpers";

const rmRegion =
  REGIONS.find((r) => r.name.toLowerCase().includes("metropolitana"))?.name ??
  REGIONS[0]?.name ??
  "";
const sampleCommune =
  getCommunes(rmRegion).find((c) => c === "Peñalolén") ??
  getCommunes(rmRegion)[0] ??
  "";

describe("Login y Register", () => {
  beforeEach(() => {
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("Login valida campos y navega a '/' si tiene éxito", async () => {
    const loginMock = vi
      .fn()
      .mockResolvedValue({ success: true, message: "Bienvenida a Modania Baby" });
    useAuthStore.setState({ user: null, login: loginMock });
    renderWithRouter(
      <GoogleOAuthProvider clientId="test-client-id">
        <Login />
      </GoogleOAuthProvider>,
      "/login",
    );

    await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(await screen.findByText("Ingresa tu correo y contraseña")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Correo electrónico"), "je.villacorta@duocuc.cl");
    await userEvent.type(screen.getByLabelText("Contraseña"), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/));
  });

  it("Register envía el payload completo y navega a /login", async () => {
    const registerMock = vi
      .fn()
      .mockResolvedValue({ success: true, message: "Cuenta creada correctamente" });
    useAuthStore.setState({ register: registerMock });
    renderWithRouter(<Register />, "/register");

    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ana Pérez");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "ana@gmail.com");
    await userEvent.type(screen.getByLabelText("Calle y número"), "Av. Grecia 4500");
    await userEvent.selectOptions(screen.getByLabelText("Región"), rmRegion);
    await userEvent.selectOptions(screen.getByLabelText("Comuna"), sampleCommune);
    await userEvent.type(screen.getByLabelText(/contraseña/i), "1234");
    await userEvent.click(screen.getByRole("button", { name: "Registrarse" }));

    expect(registerMock).toHaveBeenCalledWith({
      full_name: "Ana Pérez",
      email: "ana@gmail.com",
      address: "Av. Grecia 4500",
      region: rmRegion,
      commune: sampleCommune,
      password: "1234",
    });
    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("/login"));
  });
});

describe("Cart, Checkout y Páginas de Pago", () => {
  const body = makeCartProduct({
    product_id: 1,
    product_code: "BOD-001",
    product_name: "Body Algodón Clásico (3-6 Meses)",
    price: 11990,
    amount: 2,
  });

  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      user: makeUser({
        full_name: "Ana Pérez",
        email: "ana@gmail.com",
        address: "Av. Grecia 4500",
        region: rmRegion,
        commune: sampleCommune,
      }),
    });
    useCartStore.setState({ cart: [body] });
    useProductStore.setState({ fetchProducts: vi.fn() });
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("Cart muestra subtotal en CLP y navega a /checkout", async () => {
    renderWithRouter(<Cart />, "/cart");
    expect(screen.getAllByText("$23.980").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: "Continuar al Envío" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/checkout");
  });

  it("Checkout crea la orden y solicita preferencia de Mercado Pago", async () => {
    const assignMock = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign: assignMock });

    const order = makeOrder({ order_id: 301, status: "PENDING", total: 23980 });
    const createOrderMock = vi.fn().mockResolvedValue({ success: true, data: order });
    const createPrefMock = vi.fn().mockResolvedValue({
      success: true,
      data: { init_point: "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=123" },
    });

    useOrderStore.setState({
      createOrder: createOrderMock,
      createPaymentPreference: createPrefMock,
    });

    renderWithRouter(<Checkout />, "/checkout");

    const nameInput = screen.getByLabelText(/nombre completo/i);
    if (!(nameInput as HTMLInputElement).value) {
      await userEvent.type(nameInput, "Ana Pérez");
    }
    const emailInput = screen.getByLabelText(/correo electrónico/i);
    if (!(emailInput as HTMLInputElement).value) {
      await userEvent.type(emailInput, "ana@gmail.com");
    }
    const addressInput = screen.getByLabelText(/calle y número/i);
    if (!(addressInput as HTMLInputElement).value) {
      await userEvent.type(addressInput, "Av. Grecia 4500");
    }
    const regionSelect = screen.getByLabelText(/región/i) as HTMLSelectElement;
    if (!regionSelect.value && rmRegion) {
      await userEvent.selectOptions(regionSelect, rmRegion);
    }
    const communeSelect = screen.getByLabelText(/comuna/i) as HTMLSelectElement;
    if (!communeSelect.value && sampleCommune) {
      await userEvent.selectOptions(communeSelect, sampleCommune);
    }

    await userEvent.click(
      screen.getByRole("button", { name: /pagar con mercado pago \(\$23\.980\)/i }),
    );

    await waitFor(() => expect(createOrderMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(createPrefMock).toHaveBeenCalledWith(301));
    await waitFor(() =>
      expect(assignMock).toHaveBeenCalledWith(
        "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=123",
      ),
    );
  });

  it("PaymentSuccess y PaymentError muestran la orden y reintentan pago", async () => {
    const assignMock = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign: assignMock });

    const order = makeOrder({ order_id: 777, total: 23980 });
    const { unmount } = renderWithRouter(<PaymentSuccess />, {
      pathname: "/payment-success",
      state: { order },
    });
    expect(screen.getByRole("heading", { name: /¡compra realizada! #777/i })).toBeInTheDocument();
    unmount();

    const createPrefMock = vi.fn().mockResolvedValue({
      success: true,
      data: { init_point: "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=777" },
    });
    useOrderStore.setState({ createPaymentPreference: createPrefMock });

    renderWithRouter(<PaymentError />, { pathname: "/payment-error", state: { order } });
    expect(
      screen.getByRole("heading", { name: /no se pudo realizar el pago #777/i }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /volver a intentar/i }));
    await waitFor(() => expect(createPrefMock).toHaveBeenCalledWith(777));
    await waitFor(() =>
      expect(assignMock).toHaveBeenCalledWith(
        "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=777",
      ),
    );
  });
});

describe("MyOrders", () => {
  it("redirige a /login sin sesión y lista órdenes cuando hay usuario", async () => {
    useAuthStore.setState({ user: null });
    const { unmount } = renderWithRouter(<MyOrders />, "/my-orders");
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
    unmount();

    useAuthStore.setState({ user: makeUser() });
    useOrderStore.setState({
      orders: [
        makeOrderSummary({
          order_id: 88,
          total: 19990,
          status: "PAID",
          created_at: "2026-12-12T18:45:00Z",
        }),
      ],
      loading: false,
      error: null,
      fetchMyOrders: vi.fn(),
    });
    renderWithRouter(<MyOrders />, "/my-orders");
    expect(screen.getByText("$19.990")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver detalle" })).toBeInTheDocument();
  });
});
