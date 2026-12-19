import { selectOrder } from "../features/shopping/shoppingSelectors";
import { Link } from "react-router";
import { Check, ArrowRight } from "lucide-react";
import { useSelector } from "react-redux";
import { deliveryFee } from "../domain/pricing";
import { byId } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import styles from "./Success.module.css";

export default function Success() {
  const order = useSelector(selectOrder);
  const itemsSubtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const totalUnits = order.items.reduce((sum, item) => sum + item.qty, 0);
  const shipping = deliveryFee(itemsSubtotal);
  const couponSaving = Math.max(0, itemsSubtotal + shipping - order.due);
  const etaDate = new Date(+order.date + 432000000);
  const isCod = order.method === "Cash on delivery";

  return (
    <article className={styles.receipt}>
      <div className={styles.receiptHead}>
        <div className={styles.confirmBadge}>
          <Check className={`success ${styles.successIcon}`} />
        </div>
        <small className={`eyebrow ${styles.receiptEyebrow}`}>
          Order receipt
        </small>
        <h1>Order confirmed.</h1>
        <p className={styles.receiptTimestamp}>
          Placed on{" "}
          {new Date(order.date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      </div>

      <div className={styles.receiptStats}>
        <div className={styles.receiptStat}>
          <small>{isCod ? "Due on delivery" : "Amount paid"}</small>
          <strong>{money(order.due)}</strong>
          <span className={styles.statSub}>{order.method}</span>
        </div>
        <div className={styles.receiptStat}>
          <small>Order ID</small>
          <strong className={styles.monoId}>#{order.id}</strong>
          <span className={styles.statSub}>Keep for reference</span>
        </div>
        <div className={styles.receiptStat}>
          <small>Est. delivery</small>
          <strong>
            {etaDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
          <span className={styles.statSub}>Standard shipping</span>
        </div>
      </div>

      <div className={styles.receiptBody}>
        <div className={`row ${styles.receiptItemsHead}`}>
          <small>Purchased items</small>
          <small className="tabular">
            {totalUnits} unit{totalUnits === 1 ? "" : "s"}
          </small>
        </div>

        <div>
          {order.items.map((i) => {
            const product = byId[i.id];
            return (
              <div className={styles.receiptItem} key={i.id + i.variant}>
                <div className={styles.receiptThumb}>
                  {product && <Board p={product} />}
                </div>
                <div>
                  <div className={styles.receiptItemName}>
                    {i.qty} × {i.name}
                  </div>
                  <div className={styles.receiptItemMeta}>
                    {i.variant} · {money(i.price)} each
                  </div>
                </div>
                <div className={styles.receiptItemPrice}>
                  {money(i.price * i.qty)}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.receiptTotals}>
          <div className={`row ${styles.totalRow}`}>
            <span>Items subtotal</span>
            <b>{money(itemsSubtotal)}</b>
          </div>
          {couponSaving > 0 && (
            <div className={`row ${styles.totalRow} ${styles.isDiscount}`}>
              <span>Coupon discount</span>
              <b>−{money(couponSaving)}</b>
            </div>
          )}
          <div
            className={`row ${styles.totalRow} ${shipping === 0 ? styles.isFree : ""}`}
          >
            <span>Delivery</span>
            <b>{shipping === 0 ? "Free" : money(shipping)}</b>
          </div>
          <div className={`row ${styles.grandRow}`}>
            <span>{isCod ? "Total due" : "Total paid"}</span>
            <strong>{money(order.due)}</strong>
          </div>
        </div>

        <div className={styles.receiptFooter}>
          <Link className="primary" to="/">
            Continue shopping <ArrowRight />
          </Link>
          <span className={styles.receiptNote}>
            Demo receipt · No real charge
          </span>
        </div>
      </div>
    </article>
  );
}
