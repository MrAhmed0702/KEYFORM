import { selectOrder } from "../features/shopping/shoppingSelectors";
import { Link } from "react-router";
import { Check, ArrowRight } from "lucide-react";
import { useSelector } from "react-redux";
import { deliveryFee } from "../domain/pricing";
import { byId } from "../domain/products";
import { money } from "../money";
import Board from "../Board";

export default function Success() {
  const order = useSelector(selectOrder);
  const itemsSubtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const shipping = deliveryFee(itemsSubtotal);
  const couponSaving = Math.max(0, itemsSubtotal + shipping - order.due);
  const etaDate = new Date(+order.date + 432000000);
  const isCod = order.method === "Cash on delivery";

  return (
    <article className="receipt">
      <div className="receipt-head">
        <div className="confirm-badge">
          <Check className="success" />
        </div>
        <small className="eyebrow">Order receipt</small>
        <h1>Order confirmed.</h1>
        <p className="receipt-timestamp">
          Placed on{" "}
          {new Date(order.date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      </div>

      <div className="receipt-stats">
        <div className="receipt-stat">
          <small>{isCod ? "Due on delivery" : "Amount paid"}</small>
          <strong>{money(order.due)}</strong>
          <span className="stat-sub">{order.method}</span>
        </div>
        <div className="receipt-stat">
          <small>Order ID</small>
          <strong className="mono-id">#{order.id}</strong>
          <span className="stat-sub">Keep for reference</span>
        </div>
        <div className="receipt-stat">
          <small>Est. delivery</small>
          <strong>
            {etaDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </strong>
          <span className="stat-sub">Standard shipping</span>
        </div>
      </div>

      <div className="receipt-body">
        <div className="row receipt-items-head">
          <small>Purchased items</small>
          <small className="tabular">
            {order.items.reduce((sum, i) => sum + i.qty, 0)} unit
            {order.items.reduce((sum, i) => sum + i.qty, 0) === 1 ? "" : "s"}
          </small>
        </div>

        <div>
          {order.items.map((i) => {
            const product = byId[i.id];
            return (
              <div className="receipt-item" key={i.id + i.variant}>
                <div className="receipt-thumb">
                  {product && <Board p={product} />}
                </div>
                <div>
                  <div className="receipt-item-name">
                    {i.qty} × {i.name}
                  </div>
                  <div className="receipt-item-meta">
                    {i.variant} · {money(i.price)} each
                  </div>
                </div>
                <div className="receipt-item-price">
                  {money(i.price * i.qty)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="receipt-totals">
          <div className="row">
            <span>Items subtotal</span>
            <b>{money(itemsSubtotal)}</b>
          </div>
          {couponSaving > 0 && (
            <div className="row is-discount">
              <span>Coupon discount</span>
              <b>−{money(couponSaving)}</b>
            </div>
          )}
          <div className={"row" + (shipping === 0 ? " is-free" : "")}>
            <span>Delivery</span>
            <b>{shipping === 0 ? "Free" : money(shipping)}</b>
          </div>
          <div className="row grand">
            <span>{isCod ? "Total due" : "Total paid"}</span>
            <strong>{money(order.due)}</strong>
          </div>
        </div>

        <div className="receipt-footer">
          <Link className="primary" to="/">
            Continue shopping <ArrowRight />
          </Link>
          <span className="receipt-note">Demo receipt · No real charge</span>
        </div>
      </div>
    </article>
  );
}
