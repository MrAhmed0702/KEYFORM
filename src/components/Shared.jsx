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
export function Summary({ summary, children }) {
  return (
    <aside className="panel">
      <h3>Order summary</h3>
      {Object.entries({
        "Total MRP": summary.mrp,
        "Product discount": summary.total - summary.mrp,
        ["Coupon " + (summary.coupon?.code || "")]: -summary.saving,
        Delivery: summary.shipping,
      }).map(([key, value]) => (
        <p className="row" key={key}>
          {key}
          <b>{money(value || 0)}</b>
        </p>
      ))}
      <p>
        {summary.shipping
          ? "Add " + money(summary.shortfall) + " more for free delivery"
          : "Free delivery unlocked"}
      </p>
      <h3 className="row">
        Total <strong>{money(summary.due)}</strong>
      </h3>
      {children}
    </aside>
  );
}
