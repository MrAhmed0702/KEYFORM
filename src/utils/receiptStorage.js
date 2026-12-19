import { canPay } from "../domain/pricing";

const receiptKey = "keyform-receipt";

// Use the purchase-time name and price even if the catalogue changes later.
function receiptSnapshot(order) {
  if (!order || typeof order.id !== "string" || !order.id.trim()) return null;
  if (typeof order.method !== "string" || !order.method.trim()) return null;
  if (
    !canPay(order.due) ||
    !Number.isFinite(new Date(order.date).getTime()) ||
    !Number.isFinite(order.date)
  )
    return null;
  if (!Array.isArray(order.items) || order.items.length === 0) return null;

  const items = [];
  for (const cartItem of order.items) {
    if (!cartItem || !Number.isSafeInteger(cartItem.id) || cartItem.id < 0)
      return null;
    if (
      typeof cartItem.name !== "string" ||
      typeof cartItem.variant !== "string"
    )
      return null;
    if (
      !Number.isSafeInteger(cartItem.qty) ||
      cartItem.qty < 1 ||
      !canPay(cartItem.price)
    )
      return null;
    const { id, name, variant, qty, price } = cartItem;
    items.push({ id, name, variant, qty, price });
  }
  const { id, method, due, date } = order;
  return { id, method, due, date, items };
}

export function saveReceipt(order) {
  const receipt = receiptSnapshot(order);
  if (!receipt) return;
  try {
    sessionStorage.setItem(receiptKey, JSON.stringify(receipt));
  } catch {
    // A blocked storage operation must not undo a completed purchase.
  }
}

export function readReceipt() {
  try {
    const stored = sessionStorage.getItem(receiptKey);
    if (!stored) return null;
    return receiptSnapshot(JSON.parse(stored));
  } catch {
    return null;
  }
}
