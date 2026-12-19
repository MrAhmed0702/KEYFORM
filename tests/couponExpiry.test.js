import { afterEach, it, expect, vi } from "vitest";
import { watchExpiry } from "../src/features/shopping/couponExpiry";
import { offers, expiresAt } from "../src/domain/coupons";
import { makeStore } from "../src/app/store";
import { actions } from "../src/features/shopping/shoppingSlice";
import { selectSummary } from "../src/features/shopping/shoppingSelectors";

const expiry = expiresAt(offers[0]);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function start(now) {
  vi.useFakeTimers().setSystemTime(now);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal(
    "document",
    Object.assign(new EventTarget(), { visibilityState: "visible" }),
  );
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
  const store = makeStore();
  store.dispatch(actions.add({ id: 0, qty: 2, variant: "Linear Red" }));
  store.dispatch(actions.setCoupon("DUO900"));
  const stop = watchExpiry(store);
  return { store, stop };
}

it("refreshes at expiry even when the delay exceeds the browser maximum", () => {
  const maxDelay = 2147483647;
  const { store, stop } = start(expiry - maxDelay - 1);
  vi.advanceTimersByTime(maxDelay);
  expect(store.getState().shopping.now).toBe(expiry - 1);
  expect(selectSummary(store.getState()).due).toBe(8098);
  vi.advanceTimersByTime(1);
  expect(selectSummary(store.getState()).due).toBe(8998);
  expect(store.getState().shopping.code).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
  stop();
});

it("catches up on tab and history restoration and removes both listeners", () => {
  const { store, stop } = start(expiry - 1000);
  vi.setSystemTime(expiry - 500);
  document.dispatchEvent(new Event("visibilitychange"));
  expect(store.getState().shopping.now).toBe(expiry - 500);
  expect(vi.getTimerCount()).toBe(1);
  vi.setSystemTime(expiry - 100);
  window.dispatchEvent(new Event("pageshow"));
  expect(store.getState().shopping.now).toBe(expiry - 100);
  stop();
  expect(vi.getTimerCount()).toBe(0);
  vi.setSystemTime(expiry);
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("pageshow"));
  expect(store.getState().shopping.now).toBe(expiry - 100);
});
