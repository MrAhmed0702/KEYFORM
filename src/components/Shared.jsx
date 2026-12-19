import { Link } from "react-router";
import { ArrowRight, Check, Keyboard, Tag, Truck } from "lucide-react";
import { freeDeliveryMinimum } from "../domain/pricing";
import { money } from "../money";
import styles from "./Shared.module.css";

function formatDelta(value) {
  if (value < 0) return "−" + money(Math.abs(value));
  return money(value);
}

export function Empty({ title }) {
  return (
    <section className={`panel narrow ${styles.emptyState}`}>
      <div className={styles.emptyIcon} aria-hidden="true">
        <Keyboard />
      </div>
      <h3>{title}</h3>
      <p>Explore mechanical keyboards across 60%, 65%, 75% and 80% layouts.</p>
      <Link className="primary" to="/">
        Browse all keyboards <ArrowRight />
      </Link>
    </section>
  );
}

export function Summary({ summary, children }) {
  const productDiscount = summary.total - summary.mrp;
  const totalSaved = summary.mrp - summary.total + summary.saving;
  const progress = Math.min(
    100,
    Math.round((summary.total / freeDeliveryMinimum) * 100),
  );
  const unlocked = summary.shipping === 0;

  return (
    <aside className={`panel ${styles.summary}`} aria-label="Order summary">
      <h3 className={styles.summaryTitle}>Order summary</h3>
      <div className={styles.summaryRows}>
        <div className={`row ${styles.summaryRow}`}>
          <span>Total MRP</span>
          <b>{money(summary.mrp)}</b>
        </div>
        {productDiscount < 0 && (
          <div className={`row ${styles.summaryRow} ${styles.isDiscount}`}>
            <span>Product discount</span>
            <b>{formatDelta(productDiscount)}</b>
          </div>
        )}
        {summary.coupon ? (
          <div className={`row ${styles.summaryRow} ${styles.isCoupon}`}>
            <span>
              <Tag aria-hidden="true" /> Coupon {summary.coupon.code}
            </span>
            <b>{formatDelta(-summary.saving)}</b>
          </div>
        ) : (
          <div className={`row ${styles.summaryRow}`}>
            <span>Coupon</span>
            <b>—</b>
          </div>
        )}
        <div
          className={`row ${styles.summaryRow} ${unlocked ? styles.isFree : ""}`}
        >
          <span>Delivery</span>
          <b>{unlocked ? "Free" : money(summary.shipping)}</b>
        </div>
      </div>

      <div
        className={`${styles.shippingMeter} ${unlocked ? styles.unlocked : ""}`}
      >
        <div className={styles.shippingMeterLabel}>
          {unlocked ? (
            <>
              <Check aria-hidden="true" /> Free delivery unlocked
            </>
          ) : (
            <>
              <Truck aria-hidden="true" /> Add{" "}
              <span className="tabular">{money(summary.shortfall)}</span> more
              for free delivery
            </>
          )}
        </div>
        {!unlocked && (
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: progress + "%" }} />
          </div>
        )}
      </div>

      <div className={`row ${styles.summaryTotal}`}>
        <span className={styles.summaryTotalLabel}>Total</span>
        <strong>{money(summary.due)}</strong>
      </div>
      {totalSaved > 0 && (
        <div className={`${styles.savingsPill} tabular`}>
          You save {money(totalSaved)} on this order
        </div>
      )}
      <div className={styles.summaryActions}>{children}</div>
    </aside>
  );
}
