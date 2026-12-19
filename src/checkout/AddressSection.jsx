import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import checkoutStyles from "./Checkout.module.css";
import styles from "./AddressSection.module.css";

export const defaultAddress =
  "Ahmed Mochi · 22 Hill Road, Bandra West, Mumbai 400050";

export function AddressSection({ address, choose }) {
  const [addresses, save] = useState([defaultAddress]);
  return (
    <section className="panel">
      <div className={checkoutStyles.sectionHead}>
        <div className={checkoutStyles.sectionHeadTitle}>
          <span className={checkoutStyles.stepNum} aria-hidden="true">
            1
          </span>
          <h3 id="address-title">Delivery address</h3>
        </div>
        <div className={styles.addressPicker}>
          <span aria-hidden="true">{address ? "Change" : "Choose"}</span>
          <ChevronDown aria-hidden="true" />
          <select
            className={styles.addressSelectOverlay}
            aria-label="Delivery address"
            value={address}
            onChange={(e) => choose(e.target.value)}
          >
            {addresses.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
            <option value="">+ Add new address</option>
          </select>
        </div>
      </div>

      {address ? (
        <div className={styles.addressCard}>
          <div className={styles.addressIcon} aria-hidden="true">
            <MapPin />
          </div>
          <div className={styles.addressContent}>
            <small>Deliver to</small>
            <p className={styles.addressValue}>{address}</p>
          </div>
        </div>
      ) : (
        <form
          className={styles.addressForm}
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
              <label key={s} className={i < 2 ? styles.full : undefined}>
                {s}
                <input
                  name={s}
                  inputMode={i === 3 ? "numeric" : "text"}
                  placeholder={
                    [
                      "e.g. Asha Kulkarni",
                      "House number, street, locality",
                      "e.g. Mumbai",
                      "6-digit PIN",
                    ][i]
                  }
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
          <div className={styles.addressFormActions}>
            <button className="primary">Save address</button>
            <button
              type="button"
              className="secondary"
              onClick={() => choose(addresses[0])}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
