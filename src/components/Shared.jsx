import { Link } from "react-router";
import { ArrowRight, Check, Keyboard, Tag, Truck } from "lucide-react";
import { freeDeliveryMinimum } from "../domain/pricing";
import { money } from "../money";

function formatDelta(value) {
  if (value < 0) return "−" + money(Math.abs(value));
  return money(value);
}

export function Empty({ title }) {
  return (
    <section className="panel narrow empty-state">
      <div className="empty-icon" aria-hidden="true">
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
    <aside className="panel summary" aria-label="Order summary">
      <h3>Order summary</h3>
      <div className="summary-rows">
        <div className="row summary-row">
          <span>Total MRP</span>
          <b>{money(summary.mrp)}</b>
        </div>
        {productDiscount < 0 && (
          <div className="row summary-row is-discount">
            <span>Product discount</span>
            <b>{formatDelta(productDiscount)}</b>
          </div>
        )}
        {summary.coupon ? (
          <div className="row summary-row is-coupon">
            <span>
              <Tag aria-hidden="true" /> Coupon {summary.coupon.code}
            </span>
            <b>{formatDelta(-summary.saving)}</b>
          </div>
        ) : (
          <div className="row summary-row">
            <span>Coupon</span>
            <b>—</b>
          </div>
        )}
        <div className={"row summary-row" + (unlocked ? " is-free" : "")}>
          <span>Delivery</span>
          <b>{unlocked ? "Free" : money(summary.shipping)}</b>
        </div>
      </div>

      <div className={"shipping-meter" + (unlocked ? " unlocked" : "")}>
        <div className="shipping-meter-label">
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

      <div className="row summary-total">
        <span className="summary-total-label">Total</span>
        <strong>{money(summary.due)}</strong>
      </div>
      {totalSaved > 0 && (
        <div className="savings-pill tabular">
          You save {money(totalSaved)} on this order
        </div>
      )}
      <div className="summary-actions">{children}</div>
    </aside>
  );
}
