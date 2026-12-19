import { nanoid } from "@reduxjs/toolkit";
import { actions } from "./shoppingSlice";
import { selectOrder } from "./shoppingSelectors";

export function completeOrder(method, due) {
  return function submitOrder(dispatch, getState) {
    const id = nanoid(8).toUpperCase();
    const date = Date.now();
    dispatch(actions.completed({ method, due, id, date }));

    // A rejected attempt leaves the previous receipt intact.
    const order = selectOrder(getState());
    if (order?.id !== id) return false;
    return id;
  };
}
