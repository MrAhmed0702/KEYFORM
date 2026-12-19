import { actions } from "../features/shopping/shoppingSlice";
import { completeOrder } from "../features/shopping/shoppingThunks";
import { useRef, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { cardErrors } from "../domain/validation";
export function useMockPayment() {
  const dispatch = useDispatch();
  const timer = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, warn] = useState("");
  // Leaving checkout cancels an unfinished simulation.
  useEffect(() => () => clearTimeout(timer.current), []);
  function submit({ method, due, declined, card }) {
    if (timer.current !== null) return;
    const now = Date.now();
    dispatch(actions.refresh(now));
    if (card && Object.keys(cardErrors(card, now)).length) {
      warn("Check the card expiry and try again.");
      return;
    }
    setBusy(true);
    warn("");
    timer.current = setTimeout(() => {
      if (declined) warn("Payment declined. Try another UPI ID or method.");
      else if (dispatch(completeOrder(method, due))) return;
      else
        warn(
          "Your total changed. Review the updated amount and confirm again.",
        );
      timer.current = null;
      setBusy(false);
    }, 1200);
  }
  return { busy, error, warn, submit };
}
