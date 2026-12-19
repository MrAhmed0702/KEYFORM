import { AlertCircle } from "lucide-react";
import { banks, testCards, validUpi as checkUpi } from "../domain/validation";
import styles from "./PaymentFields.module.css";

const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);

function feedback(field, errors) {
  return {
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? field + "-error" : undefined,
  };
}

function ErrorNote({ id, message }) {
  return (
    <p id={id} className="field-error" role="alert">
      <AlertCircle aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

const upiApps = [
  { name: "Google Pay", handle: "okaxis", mark: "G" },
  { name: "PhonePe", handle: "ybl", mark: "P" },
  { name: "Paytm", handle: "paytm", mark: "₹" },
];

const cardMarks = { Visa: "V", Mastercard: "M", RuPay: "R" };

export function UpiPayment({ upi, setUpi, warn }) {
  const validUpi = checkUpi(upi);
  const invalid = !!upi && !validUpi;
  return (
    <>
      <div className={styles.choiceGrid} role="group" aria-label="Quick UPI apps">
        {upiApps.map((app) => {
          const id = "demo@" + app.handle;
          const active = upi.toLowerCase() === id;
          return (
            <button
              type="button"
              key={app.name}
              className={`${styles.choiceTile} ${active ? styles.isActive : ""}`}
              aria-pressed={active}
              onClick={() => {
                setUpi(id);
                warn("");
              }}
            >
              <span className={styles.tileMark} aria-hidden="true">
                {app.mark}
              </span>
              {app.name}
            </button>
          );
        })}
      </div>
      <div className={styles.fieldCell}>
        <label>
          UPI ID
          <input
            className={styles.inputMono}
            placeholder="name@bank"
            value={upi}
            aria-invalid={invalid}
            aria-describedby={invalid ? "upi-error" : undefined}
            onChange={(e) => {
              setUpi(e.target.value.trim());
              warn("");
            }}
          />
        </label>
        {invalid && (
          <ErrorNote id="upi-error" message="Enter a UPI ID like name@bank." />
        )}
      </div>
    </>
  );
}

export function CardPayment({ card, setCard, errors: allErrors }) {
  const { number, expiry, cvv, name } = card;
  const errors = Object.fromEntries(
    Object.entries(allErrors).filter(([key]) => card[key]),
  );
  const brand = testCards[number];
  function change(key, value) {
    setCard({ ...card, [key]: value });
  }
  return (
    <>
      <p className="hint-text">
        Select a preset test card, then enter a future expiry and any three test
        digits.
      </p>
      <div
        className={styles.choiceGrid}
        role="group"
        aria-label="Test card presets"
      >
        {Object.entries(testCards).map(([num, type]) => {
          const active = number === num;
          return (
            <button
              type="button"
              key={type}
              className={`${styles.choiceTile} ${active ? styles.isActive : ""}`}
              aria-pressed={active}
              onClick={() => change("number", num)}
            >
              <span className={styles.tileMark} aria-hidden="true">
                {cardMarks[type] || type[0]}
              </span>
              {type}
            </button>
          );
        })}
      </div>
      <div className={styles.fieldCell}>
        <div className={styles.labelHead}>
          <label htmlFor="card-number">Test card number</label>
          {brand && <span className={styles.brandPill}>{brand}</span>}
        </div>
        <input
          id="card-number"
          className={`${styles.inputMono} ${styles.cardNumberInput}`}
          placeholder="Select a preset card above"
          autoComplete="off"
          inputMode="numeric"
          {...feedback("number", errors)}
          value={number.replace(/(.{4})(?=.)/g, "$1 ")}
          onChange={(e) => change("number", digits(e.target.value, 16))}
        />
        {errors.number && (
          <ErrorNote id="number-error" message={errors.number} />
        )}
      </div>
      <div className={styles.fieldGrid}>
        <div className={styles.fieldCell}>
          <label>
            Expiry MM/YY
            <input
              className={styles.inputMono}
              placeholder="MM/YY"
              inputMode="numeric"
              value={expiry}
              {...feedback("expiry", errors)}
              onChange={(e) =>
                change(
                  "expiry",
                  digits(e.target.value, 4).replace(/^(..)(.+)/, "$1/$2"),
                )
              }
            />
          </label>
          {errors.expiry && (
            <ErrorNote id="expiry-error" message={errors.expiry} />
          )}
        </div>
        <div className={styles.fieldCell}>
          <label>
            CVV
            <input
              className={styles.inputMono}
              type="password"
              placeholder="•••"
              {...feedback("cvv", errors)}
              autoComplete="off"
              inputMode="numeric"
              value={cvv}
              onChange={(e) => change("cvv", digits(e.target.value, 3))}
            />
          </label>
          {errors.cvv && <ErrorNote id="cvv-error" message={errors.cvv} />}
        </div>
      </div>
      <div className={styles.fieldCell}>
        <label>
          Name on card
          <input
            placeholder="Fictional cardholder name"
            autoComplete="off"
            value={name}
            {...feedback("name", errors)}
            onChange={(e) => change("name", e.target.value)}
          />
        </label>
        {errors.name && <ErrorNote id="name-error" message={errors.name} />}
      </div>
    </>
  );
}

export function NetBanking({ bank, setBank }) {
  return (
    <>
      <div className={styles.choiceGrid} role="group" aria-label="Popular banks">
        {banks.slice(0, 3).map((s) => {
          const active = bank === s;
          return (
            <button
              type="button"
              key={s}
              className={`${styles.choiceTile} ${active ? styles.isActive : ""}`}
              aria-pressed={active}
              onClick={() => setBank(s)}
            >
              <span className={styles.tileMark} aria-hidden="true">
                {s[0]}
              </span>
              {s}
            </button>
          );
        })}
      </div>
      <select
        aria-label="Bank"
        value={bank}
        onChange={(e) => setBank(e.target.value)}
      >
        <option value="">Select bank</option>
        {banks.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </>
  );
}
