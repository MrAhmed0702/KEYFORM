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

// Capture time once, when the caller creates the action.
function prepareWithTimestamp(payload) {
  return { payload, meta: { now: Date.now() } };
}

function reconcileCoupon(state, now) {
  const orderSummary = bill(state.items, state.code, now);
  state.now = now;
  state.code = orderSummary.coupon?.code ?? null;
  return orderSummary;
}

function sameLine(cartItem, line) {
  return cartItem.id === line.id && cartItem.variant === line.variant;
}

function editCartItem(items, changes) {
  const index = items.findIndex((cartItem) => sameLine(cartItem, changes.line));
  if (index === -1) return items;

  const current = items[index];
  const updated = {
    id: current.id,
    variant: changes.variant ?? current.variant,
    qty: changes.qty ?? current.qty,
  };
  if (!validLine(updated)) return items;

  if (updated.variant === current.variant) {
    return items.with(index, updated);
  }

  const otherItems = items.filter((_, position) => position !== index);
  const merged = merge(otherItems, updated);
  // A rejected merge (for example, quantity overflow) must keep the original line.
  if (merged === otherItems) return items;
  return merged;
}

const shopping = createSlice({
  name: "shopping",
  initialState: initialShopping,
  reducers: {
    add: {
      prepare: prepareWithTimestamp,
      reducer(state, action) {
        const cartItem = action.payload;
        if (validLine(cartItem)) {
          const { id, variant, qty } = cartItem;
          state.items = merge(state.items, { id, variant, qty });
        }
        reconcileCoupon(state, action.meta.now);
      },
    },
    remove: {
      prepare: prepareWithTimestamp,
      reducer(state, action) {
        const line = action.payload;
        state.items = state.items.filter(
          (cartItem) => !sameLine(cartItem, line),
        );
        reconcileCoupon(state, action.meta.now);
      },
    },
    edit: {
      prepare: prepareWithTimestamp,
      reducer(state, action) {
        state.items = editCartItem(state.items, action.payload);
        reconcileCoupon(state, action.meta.now);
      },
    },
    setCoupon: {
      prepare: prepareWithTimestamp,
      reducer(state, action) {
        state.code = action.payload;
        reconcileCoupon(state, action.meta.now);
      },
    },
    refresh(state, action) {
      reconcileCoupon(state, action.payload);
    },
    toggleSaved(state, action) {
      const productId = action.payload;
      if (!Number.isSafeInteger(productId) || !byId[productId]) return;
      if (state.likes.includes(productId)) {
        state.likes = state.likes.filter((id) => id !== productId);
      } else {
        state.likes.push(productId);
      }
    },
    completed(state, action) {
      const { id, method, due, date } = action.payload;
      const orderSummary = reconcileCoupon(state, date);
      if (state.order?.id === id) return;
      if (!canPay(due) || orderSummary.due !== due) return;
      if (method === "Cash on delivery" && !canUseCod(due)) return;

      const purchasedItems = state.items.map((cartItem) => {
        const product = byId[cartItem.id];
        return { ...cartItem, name: product.name, price: product.price };
      });
      state.order = { id, method, due, date, items: purchasedItems };
      state.items = [];
      state.code = null;
    },
  },
});
export const actions = shopping.actions;
export const shoppingReducer = shopping.reducer;
