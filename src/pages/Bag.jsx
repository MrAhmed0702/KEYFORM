import { X, Trash2, Tag, ArrowRight } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { actions, selectSummary } from "../store";
import { byId, switches } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import { Empty, Summary } from "../components/Shared";
function CartItem({ i }) {
  const dispatch = useDispatch();
  const p = byId[i.id];
  function change(qty) {
    dispatch(actions.edit({ line: i, qty }));
  }

  return (
    <div className="line panel" key={i.id + i.variant}>
      <Board p={p} />
      <div>
        <div className="row">
          <h3>{p.name}</h3>
          <button
            aria-label={"Remove " + p.name}
            onClick={() => dispatch(actions.remove(i))}
          >
            <Trash2 />
          </button>
        </div>
        <select
          aria-label={"Switch for " + p.name}
          value={i.variant}
          onChange={(e) =>
            dispatch(
              actions.edit({
                line: i,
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
              aria-label="Decrease"
              disabled={i.qty === 1}
              onClick={() => change(i.qty - 1)}
            >
              −
            </button>
            {i.qty}
            <button aria-label="Increase" onClick={() => change(i.qty + 1)}>
              +
            </button>
          </div>
          <strong>{money(p.price * i.qty)}</strong>
        </div>
      </div>
    </div>
  );
}
export default function Bag({ go }) {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.shopping.items);
  const b = useSelector(selectSummary);
  const code = b.coupon?.code;
  return (
    <>
      <h2>Shopping bag</h2>
      {!items.length ? (
        <Empty title="Your bag is empty" go={go} />
      ) : (
        <div className="split">
          <div>
            {items.map((i) => (
              <CartItem key={i.id + i.variant} i={i} />
            ))}
            <button className="panel wide" onClick={() => go("Coupons")}>
              <Tag /> View coupons <ArrowRight />
            </button>
            {b.coupon && (
              <button onClick={() => dispatch(actions.setCoupon(null))}>
                Remove {code} <X />
              </button>
            )}
          </div>
          <Summary b={b}>
            <button className="primary" onClick={() => go("Checkout")}>
              Checkout <ArrowRight />
            </button>
          </Summary>
        </div>
      )}
    </>
  );
}
