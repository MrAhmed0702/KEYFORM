import {
  selectCartItems,
  selectSummary,
} from "../features/shopping/shoppingSelectors";
import { actions } from "../features/shopping/shoppingSlice";
import { Link } from "react-router";
import { X, Trash2, Tag, ArrowRight } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { byId, switches } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import { Empty, Summary } from "../components/Shared";
function CartItem({ item }) {
  const dispatch = useDispatch();
  const product = byId[item.id];
  const label = product.name + ", " + item.variant;
  function change(qty) {
    dispatch(actions.edit({ line: item, qty }));
  }

  return (
    <div className="line panel">
      <Board p={product} />
      <div>
        <div className="row">
          <h3>{product.name}</h3>
          <button
            aria-label={"Remove " + label}
            onClick={() => dispatch(actions.remove(item))}
          >
            <Trash2 />
          </button>
        </div>
        <select
          aria-label={"Switch for " + label}
          value={item.variant}
          onChange={(e) =>
            dispatch(
              actions.edit({
                line: item,
                variant: e.target.value,
              }),
            )
          }
        >
          {switches.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div className="row">
          <div className="step">
            <button
              aria-label={"Decrease " + label}
              disabled={item.qty === 1}
              onClick={() => change(item.qty - 1)}
            >
              −
            </button>
            {item.qty}
            <button
              aria-label={"Increase " + label}
              onClick={() => change(item.qty + 1)}
            >
              +
            </button>
          </div>
          <strong>{money(product.price * item.qty)}</strong>
        </div>
      </div>
    </div>
  );
}
export default function Bag() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const summary = useSelector(selectSummary);
  const code = summary.coupon?.code;
  return (
    <>
      <h1>Shopping bag</h1>
      {!items.length ? (
        <Empty title="Your bag is empty" />
      ) : (
        <div className="split">
          <div>
            {items.map((item) => (
              <CartItem key={item.id + item.variant} item={item} />
            ))}
            <Link className="panel wide" to="/coupons">
              <Tag /> View coupons <ArrowRight />
            </Link>
            {summary.coupon && (
              <button onClick={() => dispatch(actions.setCoupon(null))}>
                Remove {code} <X />
              </button>
            )}
          </div>
          <Summary summary={summary}>
            <Link className="primary" to="/checkout">
              Checkout <ArrowRight />
            </Link>
          </Summary>
        </div>
      )}
    </>
  );
}
