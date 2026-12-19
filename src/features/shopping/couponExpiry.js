import { offers, expiresAt } from "../../domain/coupons";
import { actions } from "./shoppingSlice";

// Browser timers accept a signed 32-bit delay. Wake early for distant offers.
const maxDelayMs = 2147483647;

export function watchExpiry(store) {
  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    store.dispatch(actions.refresh(now));
    let nextExpiry = Infinity;
    for (const coupon of offers) {
      const expiry = expiresAt(coupon);
      if (expiry > now && expiry < nextExpiry) nextExpiry = expiry;
    }
    if (nextExpiry === Infinity) return;
    const delay = Math.min(nextExpiry - now, maxDelayMs);
    timer = setTimeout(refresh, delay);
  }

  function onVisibilityChange() {
    // Background tabs can delay timers until the shopper returns.
    if (document.visibilityState === "visible") refresh();
  }

  refresh();
  document.addEventListener("visibilitychange", onVisibilityChange);
  // Back/Forward can restore a frozen page without running main.jsx again.
  window.addEventListener("pageshow", refresh);

  return function stopWatching() {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pageshow", refresh);
  };
}
