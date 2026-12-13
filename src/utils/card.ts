// Utilidades para el formulario de pago con tarjeta (simulado).
// El número completo y el CVV nunca salen del navegador: al backend solo se envían los últimos 4 dígitos.

export const onlyDigits = (value: string): string => value.replace(/\D/g, "");

// "4242424242424242" -> "4242 4242 4242 4242" (máx. 16 dígitos)
export const formatCardNumber = (value: string): string =>
  onlyDigits(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

// "1228" -> "12/28"
export const formatExpiry = (value: string): string => {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

// Algoritmo de Luhn: detecta números de tarjeta mal digitados.
export const isValidCardNumber = (value: string): boolean => {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 16) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
};

// Vencimiento MM/AA, no vencido (válido hasta el último día del mes indicado).
export const isValidExpiry = (value: string, now: Date = new Date()): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

export const isValidCvv = (value: string): boolean => /^\d{3,4}$/.test(value);

export const cardLast4 = (value: string): string => onlyDigits(value).slice(-4);
