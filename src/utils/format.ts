export const formatCLP = (amount: number): string => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};// devuelve como soles


export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });// devuelve una fecha local cl

export const cleanProductName = (name: string): string => {
  return name.replace(/\s+\d{2}(?=\s*\(|$)/, "").trim();
};