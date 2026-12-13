import { useCartStore } from "../../store/cartStore";
import { makeProduct } from "../helpers";

describe("cartStore", () => {
  const body = makeProduct({
    product_id: 1,
    product_code: "BOD-001",
    product_name: "Body Algodón Clásico",
    price: 11990,
    stock: 2,
  });
  const conjunto = makeProduct({
    product_id: 2,
    product_code: "CON-001",
    product_name: "Conjunto Bebé Ternura",
    price: 19990,
    stock: 5,
  });

  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ cart: [] });
  });

  it("agrega productos y respeta el stock máximo", () => {
    expect(useCartStore.getState().addProduct(body).success).toBe(true);
    expect(useCartStore.getState().addProduct(body).success).toBe(true);
    expect(useCartStore.getState().addProduct(body)).toEqual({
      success: false,
      message: "Alcanzaste el stock máximo disponible",
    });
    expect(useCartStore.getState().cart[0].amount).toBe(2);
  });

  it("no agrega productos sin stock", () => {
    const agotado = makeProduct({ product_id: 9, stock: 0 });
    expect(useCartStore.getState().addProduct(agotado).success).toBe(false);
    expect(useCartStore.getState().cart).toHaveLength(0);
  });

  it("increaseQuantity y decreaseQuantity respetan límites (1 .. stock)", () => {
    const s = useCartStore.getState();
    s.addProduct(body);
    s.increaseQuantity(1);
    s.increaseQuantity(1);
    expect(useCartStore.getState().cart[0].amount).toBe(2);

    s.decreaseQuantity(1);
    s.decreaseQuantity(1);
    expect(useCartStore.getState().cart[0].amount).toBe(1);
  });

  it("calcula total en CLP, elimina ítems, vacía y persiste en localStorage", () => {
    const s = useCartStore.getState();
    s.addProduct(body);
    s.addProduct(conjunto);
    expect(useCartStore.getState().getTotal()).toBe(31980);

    const persistedKey = Object.keys(localStorage).find((k) => k.includes("cart"));
    expect(persistedKey).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(persistedKey!)!).state.cart).toHaveLength(2);

    s.deleteProduct(1);
    expect(useCartStore.getState().cart.map((p) => p.product_id)).toEqual([2]);

    s.clearCart();
    expect(useCartStore.getState().cart).toEqual([]);
  });
});