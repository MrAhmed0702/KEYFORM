import { expect, it, vi, afterEach } from "vitest";
import { bill, merge, offers, deal } from "../src/store";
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
