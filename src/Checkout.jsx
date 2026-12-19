import {
  selectSummary,
  selectTimestamp,
} from "./features/shopping/shoppingSelectors";
import { useState } from "react";
import { useSelector } from "react-redux";
import {
  AlertCircle,
  Banknote,
  CreditCard,
  Info,
  Landmark,
  QrCode,
} from "lucide-react";
import { Summary } from "./components/Shared";
import { canPay, canUseCod } from "./domain/pricing";
import { money } from "./money";
import { banks, testCards, validUpi, cardErrors } from "./domain/validation";
import { useMockPayment } from "./checkout/useMockPayment";
import { AddressSection, defaultAddress } from "./checkout/AddressSection";
import { CardPayment, UpiPayment, NetBanking } from "./checkout/PaymentFields";
import styles from "./checkout/Checkout.module.css";

const methods = {
  upi: {
    label: "UPI",
    desc: "Instant payment via UPI app or ID",
    Icon: QrCode,
  },
  card: {
    label: "Card",
    desc: "Visa, Mastercard and RuPay test cards",
    Icon: CreditCard,
  },
  bank: {
    label: "Net banking",
    desc: "Pay from major Indian demo banks",
    Icon: Landmark,
  },
  cod: {
    label: "Cash on delivery",
    desc: "Available on orders under ₹5,000",
    Icon: Banknote,
  },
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
  const codAllowed = canUseCod(summary.due);
  const payment = {
    upi: validUpi(upi) && methods.upi.label,
    card: !Object.keys(errors).length && testCards[card.number],
    bank: banks.includes(bank) && bank,
    cod: codAllowed && methods.cod.label,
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
      <div className="page-head">
        <h1>Checkout</h1>
        <span className={styles.demoBadge}>
          <Info aria-hidden="true" /> Demo only · Use fictional details
        </span>
      </div>
      <div className="split">
        <fieldset className={styles.checkoutStack} disabled={busy}>
          <AddressSection address={address} choose={choose} />
          <section
            className="panel"
            role="radiogroup"
            aria-labelledby="payment-title"
          >
            <div className={styles.sectionHead}>
              <div className={styles.sectionHeadTitle}>
                <span className={styles.stepNum} aria-hidden="true">
                  2
                </span>
                <h3 id="payment-title">Payment method</h3>
              </div>
            </div>
            <div className={styles.methodList}>
              {Object.entries(methods).map(([key, { label, desc, Icon }]) => {
                const disabled = key === "cod" && !codAllowed;
                const selected = method === key;
                return (
                  <div
                    key={key}
                    className={`${styles.methodCard} ${selected ? styles.isSelected : ""} ${disabled ? styles.isDisabled : ""}`}
                  >
                    <label className={styles.methodHeader}>
                      <input
                        type="radio"
                        name="method"
                        checked={selected}
                        disabled={disabled}
                        onChange={() => {
                          select(key);
                          warn("");
                        }}
                      />
                      <span className={styles.methodIcon} aria-hidden="true">
                        <Icon />
                      </span>
                      <span className={styles.methodInfo}>
                        <span className={styles.methodTitle}>{label}</span>
                        <span className={styles.methodSub}>{desc}</span>
                      </span>
                      {disabled && (
                        <span className={styles.unavailableChip}>
                          Unavailable
                        </span>
                      )}
                    </label>
                    {selected && key !== "cod" && (
                      <div className={styles.methodBody}>
                        {key === "upi" && (
                          <UpiPayment upi={upi} setUpi={setUpi} warn={warn} />
                        )}
                        {key === "card" && (
                          <CardPayment
                            card={card}
                            setCard={setCard}
                            errors={errors}
                          />
                        )}
                        {key === "bank" && (
                          <NetBanking bank={bank} setBank={setBank} />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </fieldset>
        <Summary summary={summary}>
          <div className={styles.pay} aria-live="polite">
            {error && (
              <div className="alert-banner" role="alert">
                <AlertCircle aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className={styles.payRow}>
              <div className={styles.payMobileMeta}>
                <small>Amount payable</small>
                <strong>{money(summary.due)}</strong>
              </div>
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
          </div>
        </Summary>
      </div>
    </>
  );
}
