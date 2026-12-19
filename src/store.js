import { configureStore } from "@reduxjs/toolkit";
import {
  actions,
  initialShopping,
  shoppingReducer,
} from "./features/shopping/shoppingSlice";
import { canPay } from "./domain/pricing";
import { expiresAt, offers } from "./domain/coupons";
import { persist, read } from "./persistence";

export function makeStore() {
  const store = configureStore({
    reducer: { shopping: shoppingReducer },
    preloadedState: {
      shopping: {
        ...initialShopping,
        ...read(),
        order: readReceipt(),
        now: Date.now(),
      },
    },
  });
  let previous = store.getState().shopping;
  store.subscribe(() => {
    const next = store.getState().shopping;
    if (
      previous.items !== next.items ||
      previous.likes !== next.likes ||
      previous.code !== next.code
    )
      persist(next);
    if (next.order !== previous.order) saveReceipt(next.order);
    previous = next;
  });
  return store;
}
// Long timeouts overflow in browsers. Recheck on wake and when returning to this tab.
export function watchExpiry(store) {
  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    store.dispatch(actions.refresh(now));
    const remaining =
      Math.min(...offers.map(expiresAt).filter((t) => t > now)) - now;
    if (Number.isFinite(remaining))
      timer = setTimeout(refresh, Math.min(remaining, 2147483647));
  }
  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}
function saveReceipt(order) {
  try {
    sessionStorage.setItem("keyform-receipt", JSON.stringify(order));
  } catch {
    /* Session recovery is optional. */
  }
}
function readReceipt() {
  try {
    const order = JSON.parse(sessionStorage.getItem("keyform-receipt"));
    if (
      !order ||
      typeof order.id !== "string" ||
      typeof order.method !== "string" ||
      !canPay(order.due) ||
      !Number.isFinite(order.date) ||
      !Array.isArray(order.items) ||
      !order.items.length
    )
      return null;
    if (
      order.items.every(
        (i) =>
          typeof i.name === "string" &&
          typeof i.variant === "string" &&
          Number.isSafeInteger(i.id) &&
          Number.isSafeInteger(i.qty) &&
          i.qty > 0,
      )
    )
      return order;
  } catch {
    /* Invalid or inaccessible session data. */
  }
  return null;
}
