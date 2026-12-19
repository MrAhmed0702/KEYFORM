import { configureStore } from "@reduxjs/toolkit";
import {
  initialShopping,
  shoppingReducer,
} from "./features/shopping/shoppingSlice";
import { saveReceipt, readReceipt } from "./utils/receiptStorage";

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
