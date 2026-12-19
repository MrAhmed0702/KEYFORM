import { banks, testCards, validUpi as checkUpi } from "../domain/validation";
const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);
function feedback(field, errors) {
  return {
    "aria-invalid": !!errors[field],
    "aria-describedby": errors[field] ? field + "-error" : undefined,
  };
}
export function UpiPayment({ upi, setUpi, warn }) {
  const validUpi = checkUpi(upi);
  return (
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
          aria-invalid={!!upi && !validUpi}
          aria-describedby={upi && !validUpi ? "upi-error" : undefined}
          onChange={(e) => {
            setUpi(e.target.value.trim());
            warn("");
          }}
        />
      </label>
      {upi && !validUpi && (
        <p id="upi-error" role="alert">
          Enter a UPI ID like name@bank.
        </p>
      )}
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
      <p>
        Choose a test number. Use a future expiry and any three test digits.
      </p>
      <div className="filters">
        {Object.entries(testCards).map(([num, type]) => (
          <button key={type} onClick={() => change("number", num)}>
            {type}
          </button>
        ))}
      </div>
      <label>
        Test card number · {brand || ""}
        <input
          autoComplete="off"
          inputMode="numeric"
          {...feedback("number", errors)}
          value={number.replace(/(.{4})(?=.)/g, "$1 ")}
          onChange={(e) => change("number", digits(e.target.value, 16))}
        />
      </label>
      {errors.number && (
        <p id="number-error" role="alert">
          {errors.number}
        </p>
      )}
      <div className="row">
        <label>
          Expiry MM/YY
          <input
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
        <label>
          CVV
          <input
            type="password"
            {...feedback("cvv", errors)}
            autoComplete="off"
            inputMode="numeric"
            value={cvv}
            onChange={(e) => change("cvv", digits(e.target.value, 3))}
          />
        </label>
      </div>
      {errors.expiry && (
        <p id="expiry-error" role="alert">
          {errors.expiry}
        </p>
      )}
      <label>
        Name on card
        <input
          autoComplete="off"
          value={name}
          {...feedback("name", errors)}
          onChange={(e) => change("name", e.target.value)}
        />
      </label>
      {errors.name && (
        <p id="name-error" role="alert">
          {errors.name}
        </p>
      )}
      {errors.cvv && (
        <p id="cvv-error" role="alert">
          {errors.cvv}
        </p>
      )}
    </>
  );
}
export function NetBanking({ bank, setBank }) {
  return (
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
  );
}
