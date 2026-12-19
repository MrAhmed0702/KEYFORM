import { createSlice } from "@reduxjs/toolkit";
import { byId } from "../../domain/products";
import { merge, validLine } from "../../domain/cart";
import { bill, canPay, canUseCod } from "../../domain/pricing";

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
