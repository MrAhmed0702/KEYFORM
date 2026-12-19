import { configureStore } from "@reduxjs/toolkit";
import {
  initialShopping,
  shoppingReducer,
} from "../features/shopping/shoppingSlice";
import { read, persist } from "../utils/persistence";
import { readReceipt, saveReceipt } from "../utils/receiptStorage";

export function makeStore() {
  const now = Date.now();
  const shopping = {
    ...initialShopping,
    ...read(now),
    order: readReceipt(),
    now,
  };
  const store = configureStore({
    reducer: { shopping: shoppingReducer },
    preloadedState: { shopping },
  });

  let previousState = store.getState().shopping;
  store.subscribe(() => {
    const currentState = store.getState().shopping;
    // A clock refresh alone does not need a storage write.
    const shoppingChanged =
      currentState.items !== previousState.items ||
      currentState.likes !== previousState.likes ||
      currentState.code !== previousState.code;
    if (shoppingChanged) persist(currentState);
    if (currentState.order !== previousState.order)
      saveReceipt(currentState.order);
    previousState = currentState;
  });
  return store;
}
