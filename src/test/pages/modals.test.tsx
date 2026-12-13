import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryModal } from "../../components/modals/CategoryModal";
import { CreateUserModal } from "../../components/modals/CreateUserModal";
import { ProductModal } from "../../components/modals/ProductModal";
import { UserModal } from "../../components/modals/UserModal";
import { OrderDetailModal } from "../../components/modals/OrderDetailModal";
import { useOrderStore } from "../../store/orderStore";
import { makeOrder } from "../helpers";
import type { ProductForm } from "../../types/types";

const hidden = { hidden: true } as const;

describe("CategoryModal", () => {
  const base = { editName: "Bodies", saving: false, onChange: vi.fn(), onSave: vi.fn() };

  it("edita el nombre y dispara onSave", async () => {
    render(<CategoryModal {...base} />);
    fireEvent.change(screen.getByDisplayValue("Bodies"), { target: { value: "Bodies Clásicos" } });
    expect(base.onChange).toHaveBeenCalledWith("Bodies Clásicos");
    await userEvent.click(screen.getByRole("button", { name: /guardar/i, ...hidden }));
    expect(base.onSave).toHaveBeenCalledTimes(1);
  });
});

describe("CreateUserModal", () => {
  const newUser = {
    full_name: "",
    email: "",
    password: "",
    role: "CUSTOMER" as const,
    address: "",
    region: "",
    commune: "",
  };
  const base = {
    newUser,
    creating: false,
    onChange: vi.fn(),
    onClose: vi.fn(),
    onCreate: vi.fn(),
  };

  it("renderiza campos y notifica cambios", async () => {
    render(<CreateUserModal {...base} />);
    const emailInput = screen.getByPlaceholderText(/correo|email|vendedor/i);
    fireEvent.change(emailInput, { target: { value: "ana@gmail.com" } });
    expect(base.onChange).toHaveBeenCalledWith("email", "ana@gmail.com");
    await userEvent.click(screen.getByRole("button", { name: /cancelar/i, ...hidden }));
    expect(base.onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ProductModal", () => {
  const form: ProductForm = {
    product_code: "BOD-001",
    product_name: "Body Algodón Clásico",
    price: 11990,
    offer_price: 9990,
    stock: 12,
    description: "Body hipoalergénico",
    critical_stock: 4,
    image_url: "/products/BOD-001.jpg",
    category_id: 2,
    sizes: [
      { size_name: "0-3 Meses", stock: 6 },
      { size_name: "3-6 Meses", stock: 6 },
    ],
  };
  const categories = [
    { category_id: 1, category_name: "Accesorios" },
    { category_id: 2, category_name: "Bodies" },
  ];
  const base = {
    mode: "edit" as const,
    form,
    categories,
    saving: false,
    onChange: vi.fn(),
    onSizesChange: vi.fn(),
    onSave: vi.fn(),
  };

  it("muestra código, nombre, tallas y categorías", async () => {
    render(<ProductModal {...base} />);
    expect(screen.getByDisplayValue("BOD-001")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Body Algodón Clásico")).toBeInTheDocument();
    expect(screen.getByText("0-3 Meses")).toBeInTheDocument();
    expect(screen.getByRole("combobox", hidden)).toHaveValue("2");
    await userEvent.click(screen.getByRole("button", { name: /guardar cambios/i, ...hidden }));
    expect(base.onSave).toHaveBeenCalledTimes(1);
  });
});

describe("UserModal", () => {
  const selected = {
    user_id: 1,
    full_name: "Ana Pérez",
    email: "ana@gmail.com",
    role: "SELLER",
    account_status: "ACTIVE",
  };

  it("notifica cambios y guarda", async () => {
    const onChange = vi.fn();
    const onSave = vi.fn();
    render(<UserModal selected={selected} saving={false} onChange={onChange} onSave={onSave} />);
    fireEvent.change(screen.getByDisplayValue("Ana Pérez"), { target: { value: "Ana María" } });
    expect(onChange).toHaveBeenCalledWith("full_name", "Ana María");
    await userEvent.click(screen.getByRole("button", { name: /guardar cambios/i, ...hidden }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});

describe("OrderDetailModal", () => {
  it("carga y muestra el detalle de la orden", async () => {
    const fetchOrder = vi.fn().mockResolvedValue({
      success: true,
      data: makeOrder({
        order_id: 42,
        notes: "Dejar en conserjería",
        items: [
          {
            product_id: 1,
            product_name: "Body Algodón Clásico (3-6 Meses)",
            unit_price: 11990,
            quantity: 1,
            subtotal: 11990,
          },
        ],
      }),
    });
    useOrderStore.setState({ fetchOrder });
    render(<OrderDetailModal orderId={42} onClose={vi.fn()} />);
    expect(await screen.findByText(/Body Algodón Clásico/i)).toBeInTheDocument();
    expect(screen.getByText(/Dejar en conserjería/i)).toBeInTheDocument();
  });
});