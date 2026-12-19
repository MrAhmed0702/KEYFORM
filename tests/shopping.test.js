import { expect, it, vi, afterEach } from "vitest";
import { bill as quote, deliveryFee, canUseCod } from "../src/domain/pricing";
import { deal as evaluate, offers, expiresAt } from "../src/domain/coupons";
import { merge } from "../src/domain/cart";
import { restore, read, persist } from "../src/utils/persistence";
const bill = (items, code) => quote(items, code, Date.now());
const deal = (offer, total) => evaluate(offer, total, Date.now());
const axis = { id: 0, variant: "Linear Red", qty: 1 };
afterEach(() => vi.useRealTimers());
it("calculates the documented bag and drops an ineligible coupon", () => {
  vi.useFakeTimers().setSystemTime(new Date("2026-12-19"));
  const pair = merge([axis], axis);
  expect(axis.qty).toBe(1);
  expect(pair).toEqual([{ ...axis, qty: 2 }]);
  expect(bill(pair, "DUO900")).toMatchObject({
    total: 8998,
    mrp: 11998,
    shipping: 0,
    saving: 900,
    due: 8098,
  });
  expect(bill([axis], "DUO900").due).toBe(4499);
});
it("keeps different variants separate", () => {
  expect(merge([axis], { ...axis, variant: "Clicky Blue" })).toHaveLength(2);
});
it("charges delivery only for small nonempty bags", () => {
  expect(bill([]).due).toBe(0);
  expect(bill([{ ...axis, id: 11 }])).toMatchObject({ due: 948, shipping: 49 });
});
it("respects minima, caps, rounding and expiry", () => {
  vi.useFakeTimers().setSystemTime(new Date("2026-12-19"));
  const welcome = offers[0];
  expect(deal(welcome, 499).saving).toBe(0);
  expect(deal(welcome, 500).saving).toBe(50);
  expect(deal(welcome, 505).saving).toBe(51);
  expect(deal(welcome, 9000).saving).toBe(500);
  vi.setSystemTime(new Date("2028-01-01"));
  expect(deal(welcome, 9000).saving).toBe(0);
});
it("rejects bad quantities and unknown products", () => {
  for (const qty of [-1, 0, 0.5, NaN, "2", Infinity, Number.MAX_SAFE_INTEGER]) {
    expect(() => bill([{ ...axis, qty }])).toThrow();
    expect(merge([], { ...axis, qty })).toEqual([]);
  }
  expect(() => bill([{ ...axis, id: 99 }])).toThrow();
});
it("preserves legacy data, strips unrelated fields and merges duplicates", () => {
  expect(
    restore(
      {
        items: [
          axis,
          { ...axis, cvv: "123" },
          null,
          { ...axis, id: 99 },
          { ...axis, variant: "bad" },
        ],
        likes: [0, 1, 1, 98],
        code: "DUO900",
      },
      Date.parse("2026-12-19"),
    ),
  ).toEqual({ items: [{ ...axis, qty: 2 }], likes: [0, 1], code: "DUO900" });
  for (const raw of [
    null,
    {},
    true,
    { items: null },
    { version: 10, items: [axis] },
  ])
    expect(restore(raw, 0).items).toEqual([]);
});
it("handles broken JSON and denied storage", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => "{",
    setItem: () => {
      throw Error();
    },
  });
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect(read().items).toEqual([]);
    persist(read());
    expect(warning).toHaveBeenCalled();
  } finally {
    warning.mockRestore();
    vi.unstubAllGlobals();
  }
});
it("handles exact delivery, COD and IST expiry boundaries", () => {
  expect([998, 999, 1000, 1001].map(deliveryFee)).toEqual([49, 49, 0, 0]);
  expect([-1, 0, 4999, 5000].map(canUseCod)).toEqual([
    false,
    false,
    true,
    false,
  ]);
  const end = expiresAt(offers[0]);
  expect(evaluate(offers[0], 1000, end - 1).saving).toBe(100);
  expect(evaluate(offers[0], 1000, end).reason).toBe("expired");
});
