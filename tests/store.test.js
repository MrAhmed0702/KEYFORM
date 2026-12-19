import { it, expect, vi, afterEach } from "vitest";
import { makeStore } from "../src/store";
import {
  actions,
  shoppingReducer,
} from "../src/features/shopping/shoppingSlice";
import {
  selectCount,
  selectSummary,
} from "../src/features/shopping/shoppingSelectors";
import { completeOrder } from "../src/features/shopping/shoppingThunks";
const axis = { id: 0, qty: 1, variant: "Linear Red" };
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function setup() {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
  vi.useFakeTimers().setSystemTime(new Date("2026-12-19"));
  const store = makeStore();
  store.dispatch(actions.add(axis));
  return store;
}
it("merges switches and reconciles offers on edit", () => {
  const { dispatch, getState } = setup();
  const other = { ...axis, variant: "Clicky Blue" };
  dispatch(actions.add(other));
  dispatch(actions.edit({ line: other, variant: axis.variant }));
  expect(getState().shopping.items).toEqual([{ ...axis, qty: 2 }]);
  dispatch(actions.setCoupon("DUO900"));
  expect(selectSummary(getState()).due).toBe(8098);
  dispatch(actions.edit({ line: axis, qty: 1 }));
  expect(getState().shopping.code).toBeNull();
  dispatch(actions.edit({ line: axis, qty: -1 }));
  expect(selectCount(getState())).toBe(1);
});
it("expires offers even with unchanged items and memoizes across saved toggles", () => {
  const { dispatch, getState } = setup();
  dispatch(actions.setCoupon("TYPE15"));
  const before = selectSummary(getState());
  dispatch(actions.toggleSaved(0));
  expect(selectSummary(getState())).toBe(before);
  vi.setSystemTime(new Date("2028-01-01"));
  expect(dispatch(completeOrder("UPI", before.due))).toBe(false);
  expect(selectSummary(getState()).saving).toBe(0);
  expect(selectCount(getState())).toBe(1);
});
it("completes only once and keeps saved items", () => {
  const { dispatch, getState } = setup();
  dispatch(actions.toggleSaved(0));
  expect(dispatch(completeOrder("UPI", 4499))).toBeTruthy();
  const order = getState().shopping.order;
  expect(dispatch(completeOrder("UPI", 4499))).toBe(false);
  expect(getState().shopping.order).toEqual(order);
  expect(getState().shopping.likes).toEqual([0]);
  expect(selectCount(getState())).toBe(0);
});

it("replays the coupon decision at action creation time", () => {
  const store = setup();
  const original = store.getState().shopping;
  const action = actions.setCoupon("TYPE15");
  expect(action.payload).toBe("TYPE15");
  expect(action.meta.now).toBe(Date.now());
  const expected = shoppingReducer(original, action);
  expect(expected.code).toBe("TYPE15");
  vi.setSystemTime(new Date("2028-01-01"));
  expect(shoppingReducer(original, action)).toEqual(expected);
  expect(
    shoppingReducer(original, actions.setCoupon("TYPE15")).code,
  ).toBeNull();
});

it("checks expiry even if an invalid edit leaves the bag unchanged", () => {
  const { dispatch, getState } = setup();
  dispatch(actions.setCoupon("TYPE15"));
  vi.setSystemTime(new Date("2028-01-01"));
  dispatch(actions.edit({ line: axis, qty: 0 }));
  expect(getState().shopping.items).toEqual([axis]);
  expect(getState().shopping.code).toBeNull();
});

it("rejects COD above the limit and preserves purchased quantities after later edits", () => {
  const { dispatch, getState } = setup();
  dispatch(actions.add(axis));
  expect(dispatch(completeOrder("Cash on delivery", 8998))).toBe(false);
  expect(dispatch(completeOrder("UPI", 8998))).toBeTruthy();
  dispatch(actions.add(axis));
  dispatch(actions.edit({ line: axis, qty: 3 }));
  expect(getState().shopping.order.items).toEqual([
    { ...axis, qty: 2, name: "Axis 75", price: 4499 },
  ]);
});
