import { byId } from "./products";
import { validLine } from "./cart";
import { offers, deal } from "./coupons";
export const freeDeliveryMinimum = 1000;
export const deliveryFee = (total) =>
  total > 0 && total < freeDeliveryMinimum ? 49 : 0;
export const canPay = (due) => Number.isSafeInteger(due) && due > 0;
export const canUseCod = (due) => canPay(due) && due < 5000;
export function bill(items, code, now) {
  if (!Number.isFinite(now))
    throw new TypeError("Pricing requires a timestamp");
  if (
    !Array.isArray(items) ||
    !items.every(validLine) ||
    new Set(items.map((i) => i.id + ":" + i.variant)).size !== items.length
  )
    throw new TypeError("Invalid cart");
  const sum = (key) => items.reduce((n, i) => n + byId[i.id][key] * i.qty, 0);
  const total = sum("price"),
    mrp = sum("mrp");
  const shipping = deliveryFee(total);
  const deals = offers
    .map((o) => deal(o, total, now))
    .sort((a, b) => b.saving - a.saving);
  const coupon = deals.find((o) => o.code === code && !o.reason);
  const saving = coupon?.saving || 0;
  return {
    mrp,
    total,
    shipping,
    deals,
    coupon,
    saving,
    due: total + shipping - saving,
    shortfall: Math.max(0, freeDeliveryMinimum - total),
  };
}
