import {
  selectSummary,
  selectTimestamp,
} from "./features/shopping/shoppingSelectors";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Summary } from "./components/Shared";
import { canPay, canUseCod } from "./domain/pricing";
import { money } from "./money";
import { banks, testCards, validUpi, cardErrors } from "./domain/validation";
import { useMockPayment } from "./checkout/useMockPayment";
import { AddressSection, defaultAddress } from "./checkout/AddressSection";
import { CardPayment, UpiPayment, NetBanking } from "./checkout/PaymentFields";
const methods = {
  upi: "UPI",
  card: "Card",
  bank: "Net banking",
  cod: "Cash on delivery",
};
export default function Checkout() {
  const summary = useSelector(selectSummary);
  const now = useSelector(selectTimestamp);
  const [address, choose] = useState(defaultAddress);
  const [method, select] = useState("upi");
  const [upi, setUpi] = useState("");
  const [bank, setBank] = useState("");
  const [card, setCard] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const { busy, error, warn, submit } = useMockPayment();
  const errors = cardErrors(card, now);
  const payment = {
    upi: validUpi(upi) && methods.upi,
    card: !Object.keys(errors).length && testCards[card.number],
    bank: banks.includes(bank) && bank,
    cod: canUseCod(summary.due) && methods.cod,
  }[method];
  function pay() {
    if (!payment || !address || !canPay(summary.due) || busy) return;
    submit({
      method: payment,
      due: summary.due,
      declined: method === "upi" && upi.toLowerCase() === "fail@upi",
      card: method === "card" ? card : null,
    });
  }
  return (
    <>
      <h1>Checkout</h1>
      <div className="split">
        <fieldset disabled={busy}>
          <AddressSection address={address} choose={choose} />
          <section
            className="panel"
            role="radiogroup"
            aria-labelledby="payment-title"
          >
            <h3 id="payment-title">Payment method</h3>
            <p>Demo only. Use fictional details.</p>
            {Object.entries(methods).map(([key, label]) => (
              <div key={key} className="method">
                <label>
                  <input
                    type="radio"
                    name="method"
                    checked={method === key}
                    disabled={key === "cod" && !canUseCod(summary.due)}
                    onChange={() => {
                      select(key);
                      warn("");
                    }}
                  />
                  {label}
                  {key === "cod" ? " (under ₹5,000)" : ""}
                </label>
                {method === key && key === "upi" && (
                  <UpiPayment upi={upi} setUpi={setUpi} warn={warn} />
                )}
                {method === key && key === "card" && (
                  <CardPayment card={card} setCard={setCard} errors={errors} />
                )}
                {method === key && key === "bank" && (
                  <NetBanking bank={bank} setBank={setBank} />
                )}
              </div>
            ))}
          </section>
        </fieldset>
        <Summary summary={summary}>
          <div className="pay" aria-live="polite">
            <div role="alert">{error}</div>
            <button
              className="primary"
              disabled={!canPay(summary.due) || !address || !payment || busy}
              onClick={pay}
            >
              {busy
                ? "Processing…"
                : (method === "cod" ? "Place order · " : "Pay ") +
                  money(summary.due)}
            </button>
          </div>
        </Summary>
      </div>
    </>
  );
}
