export const formatCLP = (amount: number): string => {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};// devuelve como pesos chilenos (ej. $20.000)


export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });// devuelve una fecha local cl

export const cleanProductName = (name: string): string => {
  return name.replace(/\s+\d{2}(?=\s*\(|$)/, "").trim();
};