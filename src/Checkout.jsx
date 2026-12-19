import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { completeOrder, selectSummary } from "./store";
import { Summary } from "./components/Shared";
import { canPay, canUseCod } from "./domain/pricing";
import { useEffect, useState } from "react";
import { money } from "./money";

const methods = ["UPI", "Card", "Net banking", "Cash on delivery"];
const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Yes Bank",
];
const tests = {
  4111111111111111: "Visa",
  5555555555554444: "Mastercard",
  6070000000000000: "RuPay",
};
const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);

export default function Checkout({ go }) {
  const b = useSelector(selectSummary);
  const dispatch = useDispatch();
  const finish = useCallback(
    (method) => {
      if (dispatch(completeOrder(method, b.due))) go("Success");
    },
    [dispatch, b.due, go],
  );
  const [addresses, save] = useState([
    "Ahmed Mochi · 22 Hill Road, Bandra West, Mumbai 400050",
  ]);
  const [address, choose] = useState(addresses[0]);
  const [method, select] = useState("UPI"),
    [upi, setUpi] = useState(""),
    [bank, setBank] = useState("");
  const [number, setNumber] = useState(""),
    [expiry, setExpiry] = useState(""),
    [name, setName] = useState(""),
    [cvv, setCvv] = useState("");
  const [busy, process] = useState(false),
    [error, warn] = useState("");
  const [month, year] = expiry.split("/");
  const [now] = useState(() => new Date());
  const current =
    month >= 1 &&
    month <= 12 &&
    year?.length === 2 &&
    new Date(2000 + Number(year), Number(month), 1) > now;
  const validUpi = /^[a-z0-9][a-z0-9._-]{1,63}@[a-z][a-z0-9]{1,30}$/i.test(upi);
  const valid = [
    validUpi,
    tests[number] &&
      current &&
      cvv.length === 3 &&
      /^[a-z][a-z .'-]+$/i.test(name.trim()),
    bank,
    canUseCod(b.due),
  ][methods.indexOf(method)];
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      if (method === "UPI" && upi.toLowerCase() === "fail@upi") {
        process(false);
        warn("Payment declined. Try another UPI ID or method.");
      } else
        finish(
          method === "Card"
            ? tests[number]
            : method === "Net banking"
              ? bank
              : method,
        );
    }, 1200);
    return () => clearTimeout(timer);
  }, [busy, finish, method, number, bank, upi]);
  return (
    <>
      <h2>Checkout</h2>
      <div className="split">
        <fieldset disabled={busy}>
          <section className="panel">
            <h3>Delivery address</h3>
            <select
              aria-label="Delivery address"
              value={address}
              onChange={(e) => choose(e.target.value)}
            >
              {addresses.map((a) => (
                <option key={a}>{a}</option>
              ))}
              <option value="">+ Add new address</option>
            </select>
            {address ? (
              <p>{address}</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const a = Array.from(new FormData(e.target).values())
                    .map((s) => s.trim())
                    .join(", ");
                  save([...new Set([...addresses, a])]);
                  choose(a);
                }}
              >
                {["Full name", "Street and building", "City", "PIN code"].map(
                  (s, i) => (
                    <label key={s}>
                      {s}
                      <input
                        name={s}
                        required
                        pattern={i === 3 ? "[1-9][0-9]{5}" : ".*\\S.*"}
                      />
                    </label>
                  ),
                )}
                <button className="primary">Save address</button>
              </form>
            )}
          </section>
          <section className="panel">
            <h3>Payment method</h3>
            <p>Demo only. Use fictional details.</p>
            {methods.map((m, i) => (
              <div key={m} className="method">
                <label>
                  <input
                    type="radio"
                    name="method"
                    checked={m === method}
                    disabled={i === 3 && !canUseCod(b.due)}
                    onChange={() => {
                      select(m);
                      warn("");
                    }}
                  />
                  {m}
                  {i === 3 ? " (under ₹5,000)" : ""}
                </label>
                {method === m && i === 0 && (
                  <>
                    <div className="filters">
                      {["Google Pay", "PhonePe", "Paytm"].map((s, j) => (
                        <button
                          key={s}
                          onClick={() => {
                            setUpi("demo@" + ["okaxis", "ybl", "paytm"][j]);
                            warn("");
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <label>
                      UPI ID
                      <input
                        placeholder="name@bank"
                        value={upi}
                        onChange={(e) => {
                          setUpi(e.target.value.trim());
                          warn("");
                        }}
                      />
                    </label>
                    {upi && !validUpi && (
                      <p role="alert">Enter a UPI ID like name@bank.</p>
                    )}
                  </>
                )}
                {method === m && i === 1 && (
                  <>
                    <p>
                      Choose a test number. Use a future expiry and any three
                      test digits.
                    </p>
                    <div className="filters">
                      {Object.entries(tests).map(([num, type]) => (
                        <button key={type} onClick={() => setNumber(num)}>
                          {type}
                        </button>
                      ))}
                    </div>
                    <label>
                      Test card number · {tests[number] || ""}
                      <input
                        autoComplete="off"
                        inputMode="numeric"
                        value={number.replace(/(.{4})(?=.)/g, "$1 ")}
                        onChange={(e) => setNumber(digits(e.target.value, 16))}
                      />
                    </label>
                    {number.length === 16 && !tests[number] && (
                      <p role="alert">Select one of the test cards above.</p>
                    )}
                    <div className="row">
                      <label>
                        Expiry MM/YY
                        <input
                          inputMode="numeric"
                          value={expiry}
                          onChange={(e) =>
                            setExpiry(
                              digits(e.target.value, 4).replace(
                                /^(..)(.+)/,
                                "$1/$2",
                              ),
                            )
                          }
                        />
                      </label>
                      <label>
                        CVV
                        <input
                          type="password"
                          autoComplete="off"
                          inputMode="numeric"
                          value={cvv}
                          onChange={(e) => setCvv(digits(e.target.value, 3))}
                        />
                      </label>
                    </div>
                    {expiry.length === 5 && !current && (
                      <p role="alert">
                        Enter a valid, unexpired month and year.
                      </p>
                    )}
                    <label>
                      Name on card
                      <input
                        autoComplete="off"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                  </>
                )}
                {method === m && i === 2 && (
                  <>
                    <div className="filters">
                      {banks.slice(0, 3).map((s) => (
                        <button key={s} onClick={() => setBank(s)}>
                          {s}
                        </button>
                      ))}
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
                )}
              </div>
            ))}
          </section>
        </fieldset>
        <Summary b={b}>
          <div className="pay">
            <div role="alert">{error}</div>
            <button
              className="primary"
              disabled={!canPay(b.due) || !address || !valid || busy}
              onClick={() => process(true)}
            >
              {busy
                ? "Processing…"
                : (method === methods[3] ? "Place order · " : "Pay ") +
                  money(b.due)}
            </button>
          </div>
        </Summary>
      </div>
    </>
  );
}
