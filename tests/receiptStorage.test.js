import { it, expect, vi, afterEach } from "vitest";
import { readReceipt, saveReceipt } from "../src/utils/receiptStorage";

const order = {
  id: "ORDER123",
  date: Date.parse("2026-12-19"),
  due: 4499,
  method: "Visa",
  items: [
    { id: 0, name: "Axis 75", price: 4499, variant: "Linear Red", qty: 1 },
  ],
};
afterEach(() => vi.unstubAllGlobals());

it("stores and restores only the receipt fields", () => {
  const storage = { setItem: vi.fn(), getItem: vi.fn() };
  vi.stubGlobal("sessionStorage", storage);
  const extraFields = {
    ...order,
    cvv: "123",
    items: [{ ...order.items[0], card: "demo" }],
  };
  saveReceipt(extraFields);
  const [key, value] = storage.setItem.mock.calls[0];
  expect(key).toBe("keyform-receipt");
  expect(JSON.parse(value)).toEqual(order);
  storage.getItem.mockReturnValue(JSON.stringify(extraFields));
  expect(readReceipt()).toEqual(order);
});

it("recovers from malformed receipts and unavailable session storage", () => {
  for (const value of [
    "{",
    null,
    JSON.stringify({ ...order, items: [null] }),
    JSON.stringify({ ...order, due: -1 }),
  ]) {
    vi.stubGlobal("sessionStorage", { getItem: () => value });
    expect(readReceipt()).toBeNull();
  }
  function denied() {
    throw new Error("Denied");
  }
  vi.stubGlobal("sessionStorage", { getItem: denied, setItem: denied });
  expect(readReceipt()).toBeNull();
  expect(() => saveReceipt(order)).not.toThrow();
});
