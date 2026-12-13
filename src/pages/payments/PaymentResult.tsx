import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiFetch, errorMessage } from "../../utils/api";
import { useCartStore } from "../../store/cartStore";
import { useProductStore } from "../../store/productStore";
import { Loading } from "../../components/Loading";
import type { Order } from "../../types/types";

export const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCartStore();
  const { fetchProducts } = useProductStore();
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const paymentId =
      searchParams.get("payment_id") ?? searchParams.get("collection_id");
    const orderId = searchParams.get("external_reference");
    const status =
      searchParams.get("status") ?? searchParams.get("collection_status");

    if (!orderId || !paymentId || paymentId === "null" || status === "rejected") {
      navigate("/payment-error", {
        state: {
          errorMessage:
            status === "rejected"
              ? "El pago fue rechazado por Mercado Pago."
              : "No se recibieron los datos de confirmación del pago.",
        },
        replace: true,
      });
      return;
    }

    const confirmPayment = async () => {
      try {
        const order = await apiFetch<Order>(
          "/payments/mercadopago/confirm",
          {
            method: "POST",
            body: {
              order_id: Number(orderId),
              payment_id: String(paymentId),
            },
          },
        );

        if (order.status === "PAID") {
          clearCart();
          await fetchProducts();
          navigate("/payment-success", { state: { order }, replace: true });
        } else {
          navigate("/payment-error", {
            state: {
              order,
              errorMessage: "Mercado Pago no confirmó el pago como aprobado.",
            },
            replace: true,
          });
        }
      } catch (err) {
        navigate("/payment-error", {
          state: { errorMessage: errorMessage(err) },
          replace: true,
        });
      }
    };

    confirmPayment();
  }, [searchParams, navigate, clearCart, fetchProducts]);

  return <Loading />;
};