import { selectSummary } from "../features/shopping/shoppingSelectors";
import { actions } from "../features/shopping/shoppingSlice";
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { money } from "../money";
function explain(offer) {
  return offer.reason === "expired"
    ? "Offer expired"
    : "Add " + money(offer.shortfall) + " more to unlock";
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
  return (
    <div className="narrow">
      <h1>Coupons</h1>
      <form
        className="row"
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
          aria-describedby="coupon-error"
          placeholder="Enter code"
          required
          onChange={() => warn("")}
        />
        <button className="primary">Apply</button>
      </form>
      <p id="coupon-error" role="alert">
        {error}
      </p>
      {[false, true].map((locked) => (
        <section key={String(locked)}>
          <h3>{locked ? "Unavailable" : "Available"}</h3>
          {!summary.deals.some((offer) => !!offer.reason === locked) && (
            <p>
              {locked
                ? "All offers unlocked."
                : "No eligible offers for this bag."}
            </p>
          )}
          {summary.deals
            .filter((offer) => !!offer.reason === locked)
            .map((offer) => (
              <div className="panel" key={offer.code}>
                <div className="row">
                  <b>
                    {offer.code}{" "}
                    {offer === summary.deals[0] && !locked && "· Best offer"}
                  </b>
                  {!locked && (
                    <button onClick={() => apply(offer.code)}>
                      Save {money(offer.saving)} <ArrowRight />
                    </button>
                  )}
                </div>
                <p>
                  {offer.title} —{" "}
                  {offer.percent
                    ? offer.percent + "% off up to " + money(offer.cap)
                    : money(offer.cap) + " off"}
                </p>
                Minimum {money(offer.min)} · Expires{" "}
                {new Date(offer.expires).toLocaleDateString("en-GB", {
                  dateStyle: "medium",
                  timeZone: "Asia/Kolkata",
                })}
                {locked && <p>{explain(offer)}</p>}
              </div>
            ))}
        </section>
      ))}
    </div>
  );
}
