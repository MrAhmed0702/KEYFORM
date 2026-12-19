import { selectOrder } from "../features/shopping/shoppingSelectors";
import { Link } from "react-router";
import { Check, ArrowRight } from "lucide-react";
import { useSelector } from "react-redux";
import { money } from "../money";
export default function Success() {
  const order = useSelector(selectOrder);
  return (
    <div className="narrow panel">
      <Check className="success" />
      <h1>Order confirmed.</h1>
      <p>
        #{order.id} · {new Date(order.date).toLocaleString("en-IN")}
      </p>
      <h3>
        {order.method === "Cash on delivery" ? "Due on delivery" : "Paid"}{" "}
        {money(order.due)} · {order.method}
      </h3>
      {order.items.map((i) => (
        <p key={i.id + i.variant}>
          {i.qty} × {i.name} — {i.variant}
        </p>
      ))}
      <p>
        Estimated delivery by{" "}
        {new Date(+order.date + 432000000).toLocaleDateString("en-IN", {
          dateStyle: "long",
        })}
      </p>
      <Link className="primary" to="/">
        Continue shopping <ArrowRight />
      </Link>
    </div>
  );
}
