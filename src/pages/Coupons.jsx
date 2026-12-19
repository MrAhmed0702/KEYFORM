import { selectSummary } from "../features/shopping/shoppingSelectors";
import { actions } from "../features/shopping/shoppingSlice";
import { useNavigate } from "react-router";
import { AlertCircle, ArrowRight, Check, Clock, Lock } from "lucide-react";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { money } from "../money";

function explain(offer) {
  return offer.reason === "expired"
    ? "Offer expired"
    : "Add " + money(offer.shortfall) + " more to unlock";
}

function formatExpiry(date) {
  return new Date(date).toLocaleDateString("en-GB", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  });
}

export default function Coupons() {
  const navigate = useNavigate();
  const summary = useSelector(selectSummary);
  const dispatch = useDispatch();
  function apply(code) {
    dispatch(actions.setCoupon(code));
    navigate("/bag", { replace: true });
  }
  const [error, warn] = useState("");
  const appliedCode = summary.coupon?.code;

  return (
    <div className="narrow">
      <div className="page-head">
        <h1>Coupons</h1>
        <span className="page-head-meta tabular">
          Bag subtotal {money(summary.total)}
        </span>
      </div>

      <form
        className="coupon-form"
        onSubmit={(e) => {
          e.preventDefault();
          const offer = summary.deals.find(
            (d) => d.code === e.target.elements.code.value.trim().toUpperCase(),
          );
          if (offer && !offer.reason) apply(offer.code);
          else
            warn(
              offer
                ? explain(offer)
                : "Unknown code. Check the spelling and try again.",
            );
        }}
      >
        <input
          aria-label="Coupon code"
          name="code"
          aria-invalid={!!error}
          aria-describedby={error ? "coupon-error" : undefined}
          placeholder="Enter promo code"
          required
          onChange={() => warn("")}
        />
        <button className="primary">Apply</button>
      </form>
      <div className="coupon-feedback">
        {error && (
          <p id="coupon-error" className="alert-banner" role="alert">
            <AlertCircle aria-hidden="true" />
            {error}
          </p>
        )}
      </div>

      {[false, true].map((locked) => {
        const group = summary.deals.filter((offer) => !!offer.reason === locked);
        return (
          <section className="coupon-section" key={String(locked)}>
            <div className="section-label">
              <h3>{locked ? "Unavailable" : "Available"}</h3>
              <span className="count-pill">{group.length}</span>
            </div>
            {!group.length ? (
              <p className="method-hint">
                {locked
                  ? "All offers are unlocked for your current bag."
                  : "No eligible offers for this bag yet."}
              </p>
            ) : (
              <div className="coupon-list">
                {group.map((offer) => {
                  const isBest = !locked && offer === summary.deals[0];
                  const isApplied = !locked && offer.code === appliedCode;
                  const unlockProgress = Math.min(
                    100,
                    Math.round((summary.total / offer.min) * 100),
                  );
                  return (
                    <article
                      className={
                        "coupon-ticket" +
                        (isBest ? " is-best" : "") +
                        (locked ? " is-locked" : "")
                      }
                      key={offer.code}
                    >
                      <div className="coupon-stub" aria-hidden="true">
                        <span className="coupon-stub-value">
                          {locked
                            ? offer.percent
                              ? offer.percent + "%"
                              : money(offer.cap)
                            : money(offer.saving)}
                        </span>
                        <span className="coupon-stub-label">
                          {locked ? "Off" : "Save"}
                        </span>
                      </div>
                      <div className="coupon-main">
                        <div className="coupon-copy">
                          <div className="coupon-badges">
                            <span className="code-chip">{offer.code}</span>
                            {isBest && (
                              <span className="best-badge">Best offer</span>
                            )}
                            {isApplied && (
                              <span className="applied-badge">
                                <Check aria-hidden="true" /> Applied
                              </span>
                            )}
                          </div>
                          <div className="coupon-desc">
                            <strong>{offer.title}</strong> —{" "}
                            {offer.percent
                              ? offer.percent + "% off up to " + money(offer.cap)
                              : money(offer.cap) + " off"}
                          </div>
                          <div className="coupon-meta tabular">
                            Min {money(offer.min)} · Exp{" "}
                            {formatExpiry(offer.expires)}
                          </div>
                          {locked && (
                            <div className="coupon-reason">
                              <span
                                className={
                                  "coupon-reason-text" +
                                  (offer.reason === "expired"
                                    ? " is-expired"
                                    : "")
                                }
                              >
                                {offer.reason === "expired" ? (
                                  <Clock aria-hidden="true" />
                                ) : (
                                  <Lock aria-hidden="true" />
                                )}
                                {explain(offer)}
                              </span>
                              {offer.reason === "minimum" && (
                                <div
                                  className="progress-track"
                                  aria-hidden="true"
                                >
                                  <div
                                    className="progress-fill"
                                    style={{ width: unlockProgress + "%" }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        {!locked && (
                          <button
                            className={
                              "coupon-apply " +
                              (isBest ? "primary" : "secondary")
                            }
                            onClick={() => apply(offer.code)}
                          >
                            Save {money(offer.saving)} <ArrowRight />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
