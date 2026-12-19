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
import styles from "./Bag.module.css";

function CartItem({ item }) {
  const dispatch = useDispatch();
  const product = byId[item.id];
  const label = product.name + ", " + item.variant;
  function change(qty) {
    dispatch(actions.edit({ line: item, qty }));
  }

  return (
    <article className={styles.bagItem}>
      <div className={styles.bagThumb}>
        <Board p={product} />
      </div>
      <div className={styles.bagBody}>
        <div className={`row ${styles.bagItemHead}`}>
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
            <div className={`${styles.bagUnit} tabular`}>
              <span>{money(product.price)} each</span>
              {product.mrp > product.price && (
                <del>{money(product.mrp)}</del>
              )}
            </div>
          </div>
          <button
            className={styles.removeBtn}
            aria-label={"Remove " + label}
            onClick={() => dispatch(actions.remove(item))}
          >
            <Trash2 />
          </button>
        </div>

        <div className={styles.switchRow}>
          <span className={styles.switchTag} aria-hidden="true">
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

        <div className={`row ${styles.bagItemFoot}`}>
          <div
            className={styles.step}
            role="group"
            aria-label={"Quantity for " + label}
          >
            <button
              aria-label={"Decrease " + label}
              disabled={item.qty === 1}
              onClick={() => change(item.qty - 1)}
            >
              −
            </button>
            <span className={styles.stepQty} aria-live="polite">
              {item.qty}
            </span>
            <button
              aria-label={"Increase " + label}
              onClick={() => change(item.qty + 1)}
            >
              +
            </button>
          </div>
          <div className={styles.bagLineTotal}>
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
            <div className={`panel ${styles.bagList}`}>
              {items.map((item) => (
                <CartItem key={item.id + item.variant} item={item} />
              ))}
            </div>

            <div
              className={`${styles.couponStrip} ${summary.coupon ? styles.isApplied : ""}`}
            >
              <div className={styles.couponStripInfo}>
                <div className={styles.couponStripIcon} aria-hidden="true">
                  <Tag />
                </div>
                <div>
                  {summary.coupon ? (
                    <>
                      <div className={styles.couponStripTitle}>
                        <span className="mono">{code}</span>
                        <span className={styles.savedBadge}>
                          Saved {money(summary.saving)}
                        </span>
                      </div>
                      <div className={styles.couponStripSub}>
                        {summary.coupon.title} applied to your bag
                      </div>
                    </>
                  ) : bestOffer ? (
                    <>
                      <div className={styles.couponStripTitle}>
                        Save {money(bestOffer.saving)} with{" "}
                        <span className="mono">{bestOffer.code}</span>
                      </div>
                      <div className={styles.couponStripSub}>
                        Best available offer for your current bag
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={styles.couponStripTitle}>
                        Have a coupon?
                      </div>
                      <div className={styles.couponStripSub}>
                        Browse offers and unlock requirements
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className={styles.couponStripActions}>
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
