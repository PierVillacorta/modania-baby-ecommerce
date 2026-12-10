import { Link, useNavigate } from "react-router-dom";
import { useCartStore } from "../store/cartStore";
import { cleanProductName, formatCLP } from "../utils/format";

const EMBALAJE_SHALOM = 3;

export const Cart = () => {
  const { cart, deleteProduct, increaseQuantity, decreaseQuantity } =
    useCartStore();
  const navigate = useNavigate();

  const isCartEmpty = cart.length === 0;

  const subtotal = cart.reduce(
    (acc, product) => acc + product.price * product.amount,
    0
  );
  const totalConEmbalaje = subtotal + EMBALAJE_SHALOM;
  const cantTotal = cart.reduce((acc, p) => acc + p.amount, 0);

  const handlePay = () => {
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
                Prendas seleccionadas{" "}
                <span className="price-tabular text-lg font-extrabold">
                  ({cantTotal})
                </span>
              </h2>

              <ul className="flex flex-col gap-4">
                {cart.map((product) => {
                  const match = product.product_name.match(
                    /^(.*?)\s*\(([^)]+)\)$/
                  );
                  const nombreBase = cleanProductName(
                    match ? match[1] : product.product_name
                  );
                  const tallaElegida = match ? match[2] : null;

                  return (
                    <li
                      key={`${product.product_id}-${product.product_name}`}
                      className="flex items-center gap-4 rounded-2xl bg-white border border-pink-baby/25 p-4 shadow-xs hover:shadow-md transition-shadow duration-300"
                    >
                      <img
                        className="h-24 w-24 rounded-xl object-cover scale-105 bg-crema shrink-0 border border-pink-baby/20"
                        alt={nombreBase}
                        src={product.image_url.split(",")[0]}
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-serif-baby text-lg font-bold text-taupe-dark">
                          {nombreBase}
                        </h3>

                        {tallaElegida && (
                          <span className="mt-1 inline-block rounded-full bg-pink-hover/25 px-2.5 py-0.5 text-xs font-bold text-taupe-dark price-tabular">
                            Talla: {tallaElegida}
                          </span>
                        )}

                        <p className="mt-1.5 text-xs text-taupe-baby/75">
                          Precio unitario:{" "}
                          <span className="font-semibold text-taupe-dark price-tabular">
                            {formatCLP(product.price)}
                          </span>
                        </p>

                        <div className="flex items-center gap-2.5 mt-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              decreaseQuantity(
                                product.product_id,
                                product.product_name
                              )
                            }
                            disabled={product.amount <= 1}
                            className="h-7 w-7 rounded-full bg-pink-hover/25 hover:bg-pink-hover/50 text-taupe-dark flex items-center justify-center font-bold transition-all cursor-pointer disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="text-sm font-bold w-6 text-center text-taupe-dark price-tabular">
                            {product.amount}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              increaseQuantity(
                                product.product_id,
                                product.product_name
                              )
                            }
                            className="h-7 w-7 rounded-full bg-pink-hover/25 hover:bg-pink-hover/50 text-taupe-dark flex items-center justify-center font-bold transition-all cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <p className="mt-2 text-sm font-extrabold text-taupe-dark">
                          Subtotal:{" "}
                          <span className="price-tabular">
                            {formatCLP(product.price * product.amount)}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteProduct(
                            product.product_id,
                            product.product_name
                          )
                        }
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-taupe-baby/50 hover:bg-red-50 hover:text-red-600 transition-all duration-300 cursor-pointer"
                        aria-label={`Eliminar ${nombreBase}`}
                      >
                        ×
                      </button>
                    </li>
                  );
                })}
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
                  <span>
                    Prendas{" "}
                    <span className="price-tabular font-semibold">
                      ({cantTotal})
                    </span>
                  </span>
                  <span className="font-bold text-taupe-dark price-tabular">
                    {formatCLP(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-taupe-baby/85">
                  <span className="flex items-center gap-1.5">
                    Embalaje Shalom
                  </span>
                  <span className="font-bold text-taupe-dark price-tabular">
                    {formatCLP(EMBALAJE_SHALOM)}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-pink-hover/20 border border-pink-baby/30 p-3 text-xs text-taupe-dark">
                <p className="font-bold flex items-center gap-1.5">
                  🚚 Envíos a todo el Perú por SHALOM
                </p>
                <p className="mt-1 text-taupe-baby/80 leading-relaxed">
                  Incluye{" "}
                  <strong className="price-tabular">
                    {formatCLP(EMBALAJE_SHALOM)}
                  </strong>{" "}
                  de embalaje seguro. El flete de agencia se paga en destino al
                  recoger.
                </p>
              </div>

              <div className="my-4 h-px bg-taupe-baby/15" />

              <div className="flex justify-between items-baseline">
                <span className="font-bold text-taupe-dark">
                  Total a transferir
                </span>
                <span className="text-2xl font-extrabold text-taupe-dark price-tabular">
                  {formatCLP(totalConEmbalaje)}
                </span>
              </div>

              <button
                type="button"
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