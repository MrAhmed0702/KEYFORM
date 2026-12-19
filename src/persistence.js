import { merge, validLine } from "./domain/cart";
import { byId } from "./domain/products";
import { bill } from "./domain/pricing";
export function restore(raw, now) {
  const empty = { items: [], likes: [], code: null };
  if (
    !raw ||
    typeof raw !== "object" ||
    (raw.version !== undefined && raw.version !== 1)
  )
    return empty;
  let items = [];
  for (const item of Array.isArray(raw.items) ? raw.items : []) {
    if (validLine(item)) {
      const { id, variant, qty } = item;
      items = merge(items, { id, variant, qty });
    }
  }
  const likes = [
    ...new Set(
      Array.isArray(raw.likes)
        ? raw.likes.filter((id) => Number.isSafeInteger(id) && byId[id])
        : [],
    ),
  ];
  return {
    items,
    likes,
    code: bill(items, raw.code, now).coupon?.code ?? null,
  };
}
export function read() {
  try {
    return restore(JSON.parse(localStorage.getItem("keyform")), Date.now());
  } catch {
    return restore(null);
  }
}
export function persist({ items, likes, code }) {
  try {
    localStorage.setItem(
      "keyform",
      JSON.stringify({ version: 1, items, likes, code }),
    );
  } catch {
    console.warn("Bag storage unavailable");
  }
}
