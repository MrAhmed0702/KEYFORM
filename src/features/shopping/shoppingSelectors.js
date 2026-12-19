import { createSelector } from "@reduxjs/toolkit";
import { bill } from "../../domain/pricing";

export const selectCartItems = (state) => state.shopping.items;
export const selectWishlistIds = (state) => state.shopping.likes;
export const selectCouponCode = (state) => state.shopping.code;
export const selectTimestamp = (state) => state.shopping.now;
export const selectOrder = (state) => state.shopping.order;

export const selectCount = createSelector([selectCartItems], (cartItems) =>
  cartItems.reduce((count, cartItem) => count + cartItem.qty, 0),
);

// Expiry can change the discount even when no cart item has changed.
export const selectSummary = createSelector(
  [selectCartItems, selectCouponCode, selectTimestamp],
  bill,
);
