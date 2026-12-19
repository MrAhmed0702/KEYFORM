import { byId, switches, products } from "./products";
// Keep the maximum combined MRP within safe integer arithmetic.
const limit = Math.floor(
  Number.MAX_SAFE_INTEGER /
    (switches.length * products.reduce((sum, p) => sum + p.mrp, 0)),
);
export function validLine(i) {
  return (
    Number.isSafeInteger(i?.id) &&
    !!byId[i.id] &&
    switches.includes(i.variant) &&
    Number.isSafeInteger(i.qty) &&
    i.qty > 0 &&
    i.qty <= limit
  );
}
export function merge(items, line) {
  if (!validLine(line)) return items;
  const same = (i) => i.id === line.id && i.variant === line.variant;
  const existing = items.find(same);
  if (!existing) return [...items, line];
  const combined = { ...line, qty: existing.qty + line.qty };
  return validLine(combined)
    ? items.map((i) => (same(i) ? combined : i))
    : items;
}
