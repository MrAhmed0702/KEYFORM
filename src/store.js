import {
  configureStore,
  createSelector,
  createSlice,
  nanoid,
} from "@reduxjs/toolkit";
import { byId } from "./domain/products";
import { merge, validLine } from "./domain/cart";
import { bill, canPay, canUseCod } from "./domain/pricing";
import { expiresAt, offers } from "./domain/coupons";
import { persist, read } from "./persistence";

export const initialShopping = {
  items: [],
  likes: [],
  code: null,
  order: null,
  now: 0,
};
const matches = (a, b) => a.id === b.id && a.variant === b.variant;
function reconcile(state, now) {
  state.now = now;
  state.code = bill(state.items, state.code, now).coupon?.code ?? null;
}
// Stamp actions before dispatch so reducer replay never reads the system clock.
function timed(change) {
  return {
    prepare: (payload) => ({ payload, meta: { now: Date.now() } }),
    reducer(state, { payload, meta }) {
      change(state, payload);
      reconcile(state, meta.now);
    },
  };
}
const shopping = createSlice({
  name: "shopping",
  initialState: initialShopping,
  reducers: {
    add: timed((state, line) => {
      if (validLine(line)) {
        const { id, variant, qty } = line;
        state.items = merge(state.items, { id, variant, qty });
      }
    }),
    remove: timed((state, line) => {
      state.items = state.items.filter((i) => !matches(i, line));
    }),
    edit: timed((state, { line, qty, variant }) => {
      const index = state.items.findIndex((i) => matches(i, line));
      if (index < 0) return;
      const current = state.items[index];
      const next = {
        id: current.id,
        variant: variant ?? current.variant,
        qty: qty ?? current.qty,
      };
      if (!validLine(next)) return;
      if (current.variant === next.variant) {
        state.items[index] = next;
        return;
      }
      const rest = state.items.filter((_, i) => i !== index);
      const merged = merge(rest, next);
      if (merged !== rest) state.items = merged;
    }),
    setCoupon: timed((state, code) => {
      state.code = code;
    }),
    refresh(state, { payload }) {
      reconcile(state, payload);
    },
    toggleSaved(state, { payload: id }) {
      if (Number.isSafeInteger(id) && byId[id])
        state.likes = state.likes.includes(id)
          ? state.likes.filter((n) => n !== id)
          : [...state.likes, id];
    },
    completed(state, { payload: { method, due, date, id } }) {
      reconcile(state, date);
      if (
        !canPay(due) ||
        bill(state.items, state.code, date).due !== due ||
        state.order?.id === id
      )
        return;
      if (method === "Cash on delivery" && !canUseCod(due)) return;
      state.order = {
        id,
        method,
        due,
        date,
        items: state.items.map((i) => ({
          ...i,
          name: byId[i.id].name,
          price: byId[i.id].price,
        })),
      };
      state.items = [];
      state.code = null;
    },
  },
});
export const actions = shopping.actions;
export const shoppingReducer = shopping.reducer;
export const selectCount = createSelector([(s) => s.shopping.items], (items) =>
  items.reduce((n, i) => n + i.qty, 0),
);
export const selectSummary = createSelector(
  [(s) => s.shopping.items, (s) => s.shopping.code, (s) => s.shopping.now],
  bill,
);

export const completeOrder = (method, due) => (dispatch, getState) => {
  const id = nanoid(8).toUpperCase();
  dispatch(actions.completed({ method, due, id, date: Date.now() }));
  return getState().shopping.order?.id === id ? id : false;
};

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
