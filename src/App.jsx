import { useState, useEffect, useRef } from "react";
import {
  ShoppingBag,
  Heart,
  Search,
  ArrowRight,
  ArrowLeft,
  Plus,
  X,
  Trash2,
  Tag,
  Check,
  ChevronDown,
} from "lucide-react";
import Board from "./Board";
import Checkout from "./Checkout";
import { products, byId, switches } from "./domain/products";
import { merge } from "./domain/cart";
import { bill } from "./domain/pricing";
import { money } from "./store";
import { read, persist } from "./persistence";
function explain(o) {
  return o.reason === "expired"
    ? "Offer expired"
    : "Add " + money(o.shortfall) + " more to unlock";
}
import "./App.css";

export default function App() {
  const [state, set] = useState(read);
  const { items, likes, code } = state;
  const [now] = useState(Date.now);
  const b = bill(items, code, now);
  const [page, show] = useState("Shop"),
    [order, receipt] = useState(null);
  const [query, search] = useState(""),
    [size, filter] = useState(0),
    [sort, sortBy] = useState("Featured");
  const [selected, pick] = useState(null),
    [slide, feature] = useState(0);
  const [loading, load] = useState(true);
  const dialog = useRef(null),
    catalog = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => load(false), 350);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    persist(state);
  }, [state]);
  function update(next, c = code) {
    set({
      ...state,
      items: next,
      code: bill(next, c, Date.now()).coupon?.code,
    });
  }
  function go(dest) {
    show(dest);
    window.scrollTo(0, 0);
    search("");
    filter(0);
    if (dest === "Success") update([], null);
  }
  function browse() {
    go("Shop");
    requestAnimationFrame(() =>
      catalog.current?.scrollIntoView({ behavior: "smooth" }),
    );
  }
  function choose(p) {
    pick(p);
    dialog.current.showModal();
  }
  const hero = products[slide];
  const list = products.filter(
    (p) =>
      (page !== "Saved" || likes.includes(p.id)) &&
      (!size || size === p.size) &&
      ("keyform " + p.name + " " + p.finish)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  list.sort(
    (a, z) =>
      ({
        "Price ↑": a.price - z.price,
        "Price ↓": z.price - a.price,
        Discount: z.off - a.off,
      })[sort] || 0,
  );
  const shopping = ["Shop", "Saved"].includes(page);
  return (
    <>
      <header>
        <nav>
          <button className="logo" onClick={() => go("Shop")}>
            <i />
            KEYFORM
          </button>
          <button className="navlink" onClick={browse}>
            Keyboards
          </button>
          <div className="push" />
          <button
            aria-label="Search"
            onClick={() => {
              browse();
              requestAnimationFrame(() =>
                document.querySelector("#search")?.focus(),
              );
            }}
          >
            <Search />
          </button>
          <button aria-label="Saved keyboards" onClick={() => go("Saved")}>
            <Heart fill={likes.length ? "currentColor" : "none"} />
          </button>
          <button className="bag" onClick={() => go("Bag")}>
            <ShoppingBag /> Bag <b>{items.reduce((n, i) => n + i.qty, 0)}</b>
          </button>
        </nav>
      </header>
      {page === "Shop" && (
        <section className="hero">
          <div className="wrap">
            <div className="copy">
              <small>
                <em /> KEYFORM SERIES &nbsp; / &nbsp; 0{slide + 1}
              </small>
              <h1>
                {hero.name}
                <span>.</span>
              </h1>
              <p>{hero.size}% layout. Hot-swappable. Built for feel.</p>
              <button className="primary" onClick={() => choose(hero)}>
                Shop {hero.name} <ArrowRight />
              </button>
            </div>
            <div className="art">
              <Board p={hero} />
            </div>
            <div className="controls">
              <button
                aria-label="Previous model"
                onClick={() => feature((slide + 2) % 3)}
              >
                <ArrowLeft />
              </button>
              <small>0{slide + 1} / 03</small>
              <button
                aria-label="Next model"
                onClick={() => feature((slide + 1) % 3)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
      )}
      <main ref={catalog}>
        {!shopping && page !== "Success" && (
          <button
            className="back"
            onClick={() => go(page === "Bag" ? "Shop" : "Bag")}
          >
            <ArrowLeft /> {page === "Bag" ? "All keyboards" : "Back to bag"}
          </button>
        )}
        {shopping ? (
          <>
            <div className="row toolbar">
              <h2>
                {page === "Shop" ? "Keyboards" : "Saved"}{" "}
                <sup>({list.length})</sup>
              </h2>
              <label className="search">
                <Search />
                <input
                  id="search"
                  type="search"
                  placeholder="Search keyboards"
                  aria-label="Search keyboards"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <label className="sort">
                Sort by
                <select
                  aria-label="Sort by"
                  value={sort}
                  onChange={(e) => sortBy(e.target.value)}
                >
                  {["Featured", "Price ↑", "Price ↓", "Discount"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown />
              </label>
            </div>
            <div className="filters">
              {[0, 60, 65, 75, 80].map((n) => (
                <button
                  key={n}
                  aria-pressed={size === n}
                  onClick={() => filter(n)}
                >
                  {n ? n + "%" : "All layouts"}
                </button>
              ))}
            </div>
            {loading ? (
              <div className="panel">Loading keyboards…</div>
            ) : !list.length ? (
              <Empty
                go={go}
                title={
                  page === "Saved" && !likes.length
                    ? "No saved keyboards yet"
                    : "No matching keyboards"
                }
              />
            ) : (
              <div className="grid">
                {list.map((p) => (
                  <article key={p.id}>
                    <div className="photo">
                      <button
                        className="preview"
                        aria-label={"Choose " + p.name}
                        onClick={() => choose(p)}
                      >
                        <Board p={p} />
                      </button>
                      <small>−{p.off}%</small>
                      <button
                        className="love"
                        aria-label={"Save " + p.name}
                        aria-pressed={likes.includes(p.id)}
                        onClick={() =>
                          set({
                            ...state,
                            likes: likes.includes(p.id)
                              ? likes.filter((id) => id !== p.id)
                              : [...likes, p.id],
                          })
                        }
                      >
                        <Heart />
                      </button>
                    </div>
                    <div className="row details">
                      <div>
                        <small>KEYFORM / {p.finish}</small>
                        <h3>{p.name}</h3>
                        <strong>{money(p.price)}</strong>{" "}
                        <del>{money(p.mrp)}</del>
                      </div>
                      <button
                        className="square"
                        aria-label={"Add " + p.name}
                        onClick={() => choose(p)}
                      >
                        <Plus />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : page === "Bag" ? (
          <>
            <h2>Shopping bag</h2>
            {!items.length ? (
              <Empty title="Your bag is empty" go={go} />
            ) : (
              <div className="split">
                <div>
                  {items.map((i, k) => {
                    const p = byId[i.id],
                      rest = items.filter((_, j) => j !== k);
                    function change(qty) {
                      update(
                        items.map((a, j) => (j === k ? { ...a, qty } : a)),
                      );
                    }
                    return (
                      <div className="line panel" key={i.id + i.variant}>
                        <Board p={p} />
                        <div>
                          <div className="row">
                            <h3>{p.name}</h3>
                            <button
                              aria-label={"Remove " + p.name}
                              onClick={() => update(rest)}
                            >
                              <Trash2 />
                            </button>
                          </div>
                          <select
                            aria-label={"Switch for " + p.name}
                            value={i.variant}
                            onChange={(e) =>
                              update(
                                merge(rest, { ...i, variant: e.target.value }),
                              )
                            }
                          >
                            {switches.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                          <div className="row">
                            <div className="step">
                              <button
                                aria-label="Decrease"
                                disabled={i.qty === 1}
                                onClick={() => change(i.qty - 1)}
                              >
                                −
                              </button>
                              {i.qty}
                              <button
                                aria-label="Increase"
                                onClick={() => change(i.qty + 1)}
                              >
                                +
                              </button>
                            </div>
                            <strong>{money(p.price * i.qty)}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <button className="panel wide" onClick={() => go("Coupons")}>
                    <Tag /> View coupons <ArrowRight />
                  </button>
                  {b.coupon && (
                    <button onClick={() => update(items, null)}>
                      Remove {code} <X />
                    </button>
                  )}
                </div>
                <Summary b={b}>
                  <button className="primary" onClick={() => go("Checkout")}>
                    Checkout <ArrowRight />
                  </button>
                </Summary>
              </div>
            )}
          </>
        ) : page === "Coupons" ? (
          <Coupons
            b={b}
            apply={(c) => {
              update(items, c);
              go("Bag");
            }}
          />
        ) : page === "Checkout" ? (
          <Checkout
            b={b}
            Summary={Summary}
            finish={(method) => {
              receipt({
                method,
                items,
                due: b.due,
                date: new Date(),
                id: crypto.randomUUID().slice(0, 8).toUpperCase(),
              });
              go("Success");
            }}
          />
        ) : (
          <div className="narrow panel">
            <Check className="success" />
            <h2>Order confirmed.</h2>
            <p>
              #{order.id} · {order.date.toLocaleString("en-IN")}
            </p>
            <h3>
              {order.method === "Cash on delivery" ? "Due on delivery" : "Paid"}{" "}
              {money(order.due)} · {order.method}
            </h3>
            {order.items.map((i) => (
              <p key={i.id + i.variant}>
                {i.qty} × {byId[i.id].name} — {i.variant}
              </p>
            ))}
            <p>
              Estimated delivery by{" "}
              {new Date(+order.date + 432000000).toLocaleDateString("en-IN", {
                dateStyle: "long",
              })}
            </p>
            <button className="primary" onClick={() => go("Shop")}>
              Continue shopping <ArrowRight />
            </button>
          </div>
        )}
      </main>
      <footer>
        Made with <span>♥</span> by Ahmed Mohammed Mochi
      </footer>
      <dialog ref={dialog} aria-label="Choose switches">
        <button
          aria-label="Close"
          className="close"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        {selected && (
          <form
            key={selected.id}
            onSubmit={(e) => {
              e.preventDefault();
              update(
                merge(items, {
                  id: selected.id,
                  qty: 1,
                  variant: e.target.elements.variant.value,
                }),
              );
              dialog.current.close();
              go("Bag");
            }}
          >
            <Board p={selected} />
            <small>KEYFORM / {selected.finish}</small>
            <h2>{selected.name}</h2>
            <label>
              Switch type
              <select name="variant">
                {switches.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <button className="primary">
              Add to bag · {money(selected.price)} <Plus />
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
function Empty({ title, go }) {
  return (
    <section className="panel narrow">
      <h3>{title}</h3>
      <button onClick={() => go("Shop")}>
        Browse all keyboards <ArrowRight />
      </button>
    </section>
  );
}
function Summary({ b, children }) {
  return (
    <aside className="panel">
      <h3>Order summary</h3>
      {Object.entries({
        "Total MRP": b.mrp,
        "Product discount": b.total - b.mrp,
        ["Coupon " + (b.coupon?.code || "")]: -b.saving,
        Delivery: b.shipping,
      }).map(([key, value]) => (
        <p className="row" key={key}>
          {key}
          <b>{money(value || 0)}</b>
        </p>
      ))}
      <p>
        {b.shipping
          ? "Add " + money(b.shortfall) + " more for free delivery"
          : "Free delivery unlocked"}
      </p>
      <h3 className="row">
        Total <strong>{money(b.due)}</strong>
      </h3>
      {children}
    </aside>
  );
}
function Coupons({ b, apply }) {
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
