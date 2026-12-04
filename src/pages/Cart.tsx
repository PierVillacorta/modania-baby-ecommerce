import { Link, useNavigate } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { useAuthStore } from "../store/authStore";
import { formatCLP } from "../utils/format";

const EMBALAJE_SHALOM = 3;

export const Cart = () => {
  const { cart, deleteProduct, increaseQuantity, decreaseQuantity } =
    useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const isCartEmpty = cart.length === 0;

  const subtotal = cart.reduce(
    (acc, product) => acc + product.price * product.amount,
    0
  );
  const totalConEmbalaje = subtotal + EMBALAJE_SHALOM;
  const cantTotal = cart.reduce((acc, p) => acc + p.amount, 0);

  const handlePay = () => {
    if (!user) {
      alert("Necesitas iniciar sesión o registrarte para continuar con la compra");
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  return (
    <section className="min-h-screen w-full bg-crema px-4 sm:px-6 lg:px-8 py-10 text-taupe-baby">
      <div className="mx-auto w-full max-w-5xl">
        {/* Título */}
        <header className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Tu selección
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Carrito de Compras
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </header>

        {isCartEmpty ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center bg-white/70 rounded-3xl border border-pink-baby/25 p-10 text-center">
            <p className="font-serif-baby text-2xl font-bold text-taupe-dark">
              Tu carrito está vacío
            </p>
            <p className="mt-2 text-sm text-taupe-baby/80">
              Explora nuestras prendas y accesorios para agregarlos aquí.
            </p>
            <Link
              to="/categories"
              className="mt-6 px-6 py-3 rounded-full bg-taupe-baby text-crema text-xs font-bold uppercase tracking-wide hover:bg-taupe-dark transition-colors shadow-xs"
            >
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_340px]">
            {/* Productos */}
            <div>
              <h2 className="mb-4 font-serif-baby text-xl font-bold text-taupe-dark">
                Prendas seleccionadas ({cantTotal})
              </h2>

              <ul className="flex flex-col gap-4">
                {cart.map((product) => (
                  <li
                    key={product.product_id}
                    className="flex items-center gap-4 rounded-2xl bg-white border border-pink-baby/25 p-4 shadow-xs hover:shadow-md transition-shadow duration-300"
                  >
                    <img
                      className="h-24 w-24 rounded-xl object-cover scale-105 bg-crema shrink-0 border border-pink-baby/20"
                      alt={product.product_name}
                      src={product.image_url.split(",")[0]}
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif-baby text-lg font-bold text-taupe-dark">
                        {product.product_name}
                      </h3>

                      <p className="mt-0.5 text-xs text-taupe-baby/75">
                        Precio unitario: {formatCLP(product.price)}
                      </p>

                      <div className="flex items-center gap-2.5 mt-2.5">
                        <button
                          onClick={() => decreaseQuantity(product.product_id)}
                          className="h-7 w-7 rounded-full bg-pink-hover/25 hover:bg-pink-hover/50 text-taupe-dark flex items-center justify-center font-bold transition-all cursor-pointer"
                        >
                          −
                        </button>
                        <span className="text-sm font-bold w-6 text-center text-taupe-dark">
                          {product.amount}
                        </span>
                        <button
                          onClick={() => increaseQuantity(product.product_id)}
                          className="h-7 w-7 rounded-full bg-pink-hover/25 hover:bg-pink-hover/50 text-taupe-dark flex items-center justify-center font-bold transition-all cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <p className="mt-2 text-sm font-extrabold text-taupe-dark">
                        Subtotal: {formatCLP(product.price * product.amount)}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteProduct(product.product_id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-taupe-baby/50 hover:bg-red-50 hover:text-red-600 transition-all duration-300 cursor-pointer"
                      aria-label={`Eliminar ${product.product_name}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resumen */}
            <aside className="h-fit rounded-3xl bg-white border border-pink-baby/25 p-6 shadow-xs md:mt-10 sticky top-24">
              <h2 className="font-serif-baby text-xl font-bold text-taupe-dark">
                Resumen de Compra
              </h2>

              <div className="my-4 h-px bg-taupe-baby/15" />

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span>Prendas ({cantTotal})</span>
                  <span className="font-bold text-taupe-dark">
                    {formatCLP(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-taupe-baby/85">
                  <span className="flex items-center gap-1.5">
                    Embalaje Shalom
                  </span>
                  <span className="font-bold text-taupe-dark">
                    {formatCLP(EMBALAJE_SHALOM)}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-pink-hover/20 border border-pink-baby/30 p-3 text-xs text-taupe-dark">
                <p className="font-bold flex items-center gap-1.5">
                  🚚 Envíos a todo el Perú por SHALOM
                </p>
                <p className="mt-1 text-taupe-baby/80 leading-relaxed">
                  Incluye {formatCLP(EMBALAJE_SHALOM)} de embalaje seguro. En el siguiente paso ingresarás tu DNI y agencia Shalom de recojo.
                </p>
              </div>

              <div className="my-4 h-px bg-taupe-baby/15" />

              <div className="flex justify-between items-baseline">
                <span className="font-bold text-taupe-dark">Total estimado</span>
                <span className="text-2xl font-extrabold text-taupe-dark">
                  {formatCLP(totalConEmbalaje)}
                </span>
              </div>

              <button
                className="mt-6 w-full rounded-full bg-taupe-baby px-5 py-3.5 text-xs md:text-sm font-bold uppercase tracking-wide text-crema hover:bg-taupe-dark shadow-xs hover:shadow-md active:scale-98 transition-all duration-300 cursor-pointer"
                onClick={handlePay}
              >
                Continuar al Envío
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};