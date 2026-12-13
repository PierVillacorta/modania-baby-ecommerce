import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";
import { About } from "../../pages/About";
import { BlogsPage } from "../../pages/BlogPage";
import { BlogDetail } from "../../pages/BlogDetail";
import { Home } from "../../pages/Home";
import { InfoProduct } from "../../pages/InfoProduct";
import { Offers } from "../../pages/Offers";
import { Categories } from "../../pages/Categories";
import { blogs } from "../../data/blogs";
import { useCartStore } from "../../store/cartStore";
import { useProductStore } from "../../store/productStore";
import { jsonResponse, makeProduct, renderAtRoute, renderWithRouter } from "../helpers";

const resetProducts = () => {
  localStorage.clear();
  useCartStore.setState({ cart: [] });
  useProductStore.setState({
    products: [],
    categories: [],
    loading: false,
    error: null,
    fetchProducts: vi.fn().mockResolvedValue(undefined),
    fetchCategories: vi.fn().mockResolvedValue(undefined),
  });
};

describe("Home y App", () => {
  const { fetchProducts: fetchReal } = useProductStore.getInitialState();
  beforeEach(resetProducts);
  afterEach(() => vi.restoreAllMocks());

  it("al montar con lista vacía pide productos al backend", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([makeProduct({ product_id: 9, product_name: "Conjunto Gala" })]),
    );
    useProductStore.setState({ fetchProducts: fetchReal });
    renderWithRouter(<App />);
    expect(screen.getByText(/suavidad y ternura en cada prenda/i)).toBeInTheDocument();
    expect(await screen.findByText("Conjunto Gala")).toBeInTheDocument();
  });

  it("muestra error cuando falla la carga", () => {
    useProductStore.setState({ error: "Error de conexión con el servidor" });
    renderWithRouter(<Home />);
    expect(screen.getByText("Error de conexión con el servidor")).toBeInTheDocument();
  });
});

describe("About y Blogs", () => {
  it("renderiza About", () => {
    render(<About />);
    expect(screen.getByRole("heading", { name: /quiénes somos/i })).toBeInTheDocument();
  });

  it("renderiza BlogsPage", () => {
    renderWithRouter(<BlogsPage />);
    expect(screen.getAllByRole("article")).toHaveLength(blogs.length);
  });

  it("renderiza BlogDetail y redirige si el id no existe", () => {
    const { unmount } = renderAtRoute("/blogs/:id", <BlogDetail />, `/blogs/${blogs[0].id}`);
    expect(screen.getByRole("heading", { name: blogs[0].title })).toBeInTheDocument();
    unmount();

    renderAtRoute("/blogs/:id", <BlogDetail />, "/blogs/9999");
    expect(screen.getByTestId("location")).toHaveTextContent("/blogs");
  });
});

describe("InfoProduct", () => {
  const body = makeProduct({
    product_id: 3,
    product_name: "Body Algodón Clásico",
    price: 11990,
    stock: 2,
    sizes: [{ product_size_id: 10, size_name: "3-6 Meses", stock: 2 }],
  });
  beforeEach(resetProducts);

  it("descuenta stock disponible hasta agotarse", async () => {
    useProductStore.setState({ products: [body] });
    renderAtRoute("/product/:product_id", <InfoProduct />, "/product/3");
    const btn = screen.getByRole("button", { name: /agregar al carrito/i });
    await userEvent.click(btn);
    expect(screen.getByText(/1 unidades disponibles en talla 3-6 Meses/i)).toBeInTheDocument();
    await userEvent.click(btn);
    expect(screen.getByRole("button", { name: /talla agotada/i })).toBeDisabled();
  });

  it("redirige a /not-found si el producto no existe", () => {
    useProductStore.setState({ products: [body] });
    renderAtRoute("/product/:product_id", <InfoProduct />, "/product/99");
    expect(screen.getByTestId("location")).toHaveTextContent("/not-found");
  });
});

describe("Offers y Categories", () => {
  beforeEach(resetProducts);

  it("Offers filtra productos en oferta o bajo el umbral", () => {
    useProductStore.setState({
      products: [
        makeProduct({ product_id: 1, product_name: "Body Económico", price: 11990, offer_price: 9990 }),
        makeProduct({ product_id: 2, product_name: "Vestido Gala", price: 32990, offer_price: null }),
      ],
    });
    renderWithRouter(<Offers />);
    expect(screen.getByText("Body Económico")).toBeInTheDocument();
  });

  it("Categories filtra por pestaña seleccionada", async () => {
    useProductStore.setState({
      categories: [
        { category_id: 2, category_name: "Bodies" },
        { category_id: 3, category_name: "Conjuntos" },
      ],
      products: [
        makeProduct({ product_id: 1, product_name: "Body Algodón Clásico", category_id: 2 }),
        makeProduct({ product_id: 2, product_name: "Conjunto Bebé Ternura", category_id: 3 }),
      ],
    });
    renderWithRouter(<Categories />);
    expect(screen.getByText("Body Algodón Clásico")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Conjuntos" }));
    expect(screen.getByText("Conjunto Bebé Ternura")).toBeInTheDocument();
    expect(screen.queryByText("Body Algodón Clásico")).not.toBeInTheDocument();
  });
});