import { it, expect, vi, afterEach } from "vitest";
import { makeStore } from "../src/store";
import { actions } from "../src/features/shopping/shoppingSlice";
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
