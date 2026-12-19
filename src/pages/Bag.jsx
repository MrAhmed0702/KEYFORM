import {
  selectCartItems,
  selectCount,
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
    <article className="bag-item">
      <div className="bag-thumb">
        <Board p={product} />
      </div>
      <div className="bag-body">
        <div className="row bag-item-head">
          <div>
            <div className="spec-line">
              <span
                className="swatch"
                style={{
                  "--swatch": product.base,
                  "--swatch-accent": product.accent,
                }}
                aria-hidden="true"
              />
              <small>{product.finish}</small>
              <span className="spec-sep" aria-hidden="true">
                /
              </span>
              <small className="tabular">{product.size}%</small>
            </div>
            <h3>{product.name}</h3>
            <div className="bag-unit tabular">
              <span>{money(product.price)} each</span>
              {product.mrp > product.price && (
                <del>{money(product.mrp)}</del>
              )}
            </div>
          </div>
          <button
            className="remove-btn"
            aria-label={"Remove " + label}
            onClick={() => dispatch(actions.remove(item))}
          >
            <Trash2 />
          </button>
        </div>

        <div className="switch-row">
          <span className="switch-tag" aria-hidden="true">
            Switch
          </span>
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
        </div>

        <div className="row bag-item-foot">
          <div className="step" role="group" aria-label={"Quantity for " + label}>
            <button
              aria-label={"Decrease " + label}
              disabled={item.qty === 1}
              onClick={() => change(item.qty - 1)}
            >
              −
            </button>
            <span className="step-qty" aria-live="polite">
              {item.qty}
            </span>
            <button
              aria-label={"Increase " + label}
              onClick={() => change(item.qty + 1)}
            >
              +
            </button>
          </div>
          <div className="bag-line-total">
            <strong>{money(product.price * item.qty)}</strong>
            {product.mrp > product.price && (
              <span>{money(product.mrp * item.qty)}</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Bag() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCount);
  const summary = useSelector(selectSummary);
  const code = summary.coupon?.code;
  const bestOffer = !summary.coupon
    ? summary.deals.find((offer) => !offer.reason)
    : null;

  return (
    <>
      <div className="page-head">
        <h1>Shopping bag</h1>
        {items.length > 0 && (
          <span className="page-head-meta tabular">
            {count} {count === 1 ? "item" : "items"}
          </span>
        )}
      </div>
      {!items.length ? (
        <Empty title="Your bag is empty" />
      ) : (
        <div className="split">
          <div>
            <div className="panel bag-list">
              {items.map((item) => (
                <CartItem key={item.id + item.variant} item={item} />
              ))}
            </div>

            <div
              className={"coupon-strip" + (summary.coupon ? " is-applied" : "")}
            >
              <div className="coupon-strip-info">
                <div className="coupon-strip-icon" aria-hidden="true">
                  <Tag />
                </div>
                <div>
                  {summary.coupon ? (
                    <>
                      <div className="coupon-strip-title">
                        <span className="mono">{code}</span>
                        <span className="saved-badge">
                          Saved {money(summary.saving)}
                        </span>
                      </div>
                      <div className="coupon-strip-sub">
                        {summary.coupon.title} applied to your bag
                      </div>
                    </>
                  ) : bestOffer ? (
                    <>
                      <div className="coupon-strip-title">
                        Save {money(bestOffer.saving)} with{" "}
                        <span className="mono">{bestOffer.code}</span>
                      </div>
                      <div className="coupon-strip-sub">
                        Best available offer for your current bag
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="coupon-strip-title">Have a coupon?</div>
                      <div className="coupon-strip-sub">
                        Browse offers and unlock requirements
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className="coupon-strip-actions">
                {summary.coupon && (
                  <button
                    className="secondary"
                    onClick={() => dispatch(actions.setCoupon(null))}
                  >
                    Remove {code} <X />
                  </button>
                )}
                <Link
                  className={summary.coupon ? "ghost" : "secondary"}
                  to="/coupons"
                >
                  View coupons <ArrowRight />
                </Link>
              </div>
            </div>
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
