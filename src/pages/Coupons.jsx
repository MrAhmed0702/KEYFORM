import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { actions, selectSummary } from "../store";
import { money } from "../money";
function explain(o) {
  return o.reason === "expired"
    ? "Offer expired"
    : "Add " + money(o.shortfall) + " more to unlock";
}
export default function Coupons() {
  const navigate = useNavigate();
  const b = useSelector(selectSummary);
  const dispatch = useDispatch();
  function apply(code) {
    dispatch(actions.setCoupon(code));
    navigate("/bag", { replace: true });
  }
  const [error, warn] = useState("");
  return (
    <div className="narrow">
      <h2>Coupons</h2>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const o = b.deals.find(
            (d) => d.code === e.target.elements.code.value.trim().toUpperCase(),
          );
          if (o && !o.reason) apply(o.code);
          else
            warn(
              o
                ? explain(o)
                : "Unknown code. Check the spelling and try again.",
            );
        }}
      >
        <input
          aria-label="Coupon code"
          name="code"
          placeholder="Enter code"
          required
          onChange={() => warn("")}
        />
        <button className="primary">Apply</button>
      </form>
      <p role="alert">{error}</p>
      {[false, true].map((locked) => (
        <section key={String(locked)}>
          <h3>{locked ? "Unavailable" : "Available"}</h3>
          {b.deals
            .filter((o) => !!o.reason === locked)
            .map((o) => (
              <div className="panel" key={o.code}>
                <div className="row">
                  <b>
                    {o.code} {o === b.deals[0] && !locked && "· Best offer"}
                  </b>
                  {!locked && (
                    <button onClick={() => apply(o.code)}>
                      Save {money(o.saving)} <ArrowRight />
                    </button>
                  )}
                </div>
                <p>
                  {o.title} —{" "}
                  {o.percent
                    ? o.percent + "% off up to " + money(o.cap)
                    : money(o.cap) + " off"}
                </p>
                Minimum {money(o.min)} · Expires{" "}
                {new Date(o.expires).toLocaleDateString("en-GB", {
                  dateStyle: "medium",
                  timeZone: "Asia/Kolkata",
                })}
                {locked && <p>{explain(o)}</p>}
              </div>
            ))}
        </section>
      ))}
    </div>
  );
}
