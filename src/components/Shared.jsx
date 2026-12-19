import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { money } from "../money";
export function Empty({ title }) {
  return (
    <section className="panel narrow">
      <h3>{title}</h3>
      <Link to="/">
        Browse all keyboards <ArrowRight />
      </Link>
    </section>
  );
}
export function Summary({ b, children }) {
  return (
    <aside className="panel">
      <h3>Order summary</h3>
      {Object.entries({
        "Total MRP": b.mrp,
        "Product discount": b.total - b.mrp,
        ["Coupon " + (b.coupon?.code || "")]: -b.saving,
        Delivery: b.shipping,
      }).map(([key, value]) => (
        <p className="row" key={key}>
          {key}
          <b>{money(value || 0)}</b>
        </p>
      ))}
      <p>
        {b.shipping
          ? "Add " + money(b.shortfall) + " more for free delivery"
          : "Free delivery unlocked"}
      </p>
      <h3 className="row">
        Total <strong>{money(b.due)}</strong>
      </h3>
      {children}
    </aside>
  );
}
