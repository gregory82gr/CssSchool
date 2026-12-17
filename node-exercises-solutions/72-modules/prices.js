// Helpers for prices. Other files should be able to use them.
const VAT = 0.24;

export function withVat(net) {
  return net * (1 + VAT);
}

export function money(amount) {
  return '€' + amount.toFixed(2);
}
