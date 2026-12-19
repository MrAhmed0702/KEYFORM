import { merge, validLine } from "../domain/cart";
import { byId } from "../domain/products";
import { bill } from "../domain/pricing";

const storageKey = "keyform";

export function restore(raw, now) {
  const empty = { items: [], likes: [], code: null };
  if (!raw || typeof raw !== "object") return empty;
  // The original unversioned bags use the same numeric product IDs.
  if (raw.version !== undefined && raw.version !== 1) return empty;

  let items = [];
  if (Array.isArray(raw.items)) {
    for (const cartItem of raw.items) {
      if (!validLine(cartItem)) continue;
      const { id, variant, qty } = cartItem;
      items = merge(items, { id, variant, qty });
    }
  }
  const likes = [];
  if (Array.isArray(raw.likes)) {
    for (const productId of raw.likes) {
      if (!Number.isSafeInteger(productId) || !byId[productId]) continue;
      if (!likes.includes(productId)) likes.push(productId);
    }
  }
  const orderSummary = bill(items, raw.code, now);
  return { items, likes, code: orderSummary.coupon?.code ?? null };
}

export function read(now = Date.now()) {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return restore(null, now);
    return restore(JSON.parse(stored), now);
  } catch {
    return restore(null, now);
  }
}

export function persist(shopping) {
  const { items, likes, code } = shopping;
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ version: 1, items, likes, code }),
    );
  } catch {
    console.warn("Bag storage unavailable");
  }
}
