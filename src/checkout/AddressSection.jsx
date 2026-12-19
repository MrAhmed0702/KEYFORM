import { useState } from "react";
export const defaultAddress =
  "Ahmed Mochi · 22 Hill Road, Bandra West, Mumbai 400050";
export function AddressSection({ address, choose }) {
  const [addresses, save] = useState([defaultAddress]);
  return (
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
                  inputMode={i === 3 ? "numeric" : "text"}
                  title={
                    i === 3
                      ? "Enter a six-digit PIN starting with 1–9"
                      : "Enter " + s.toLowerCase()
                  }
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
  );
}
