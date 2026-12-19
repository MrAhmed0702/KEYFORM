import { useState, useRef, useEffect } from "react";
import {
  Heart,
  Search,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { actions } from "../store";
import { products, switches } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import { Empty } from "../components/Shared";
function Hero({ choose }) {
  const [slide, feature] = useState(0);
  const featured = products.slice(0, 3);
  const hero = featured[slide];
  return (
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
            onClick={() => feature((slide + 2) % featured.length)}
          >
            <ArrowLeft />
          </button>
          <small>0{slide + 1} / 03</small>
          <button
            aria-label="Next model"
            onClick={() => feature((slide + 1) % featured.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
function ProductCard({ p, choose }) {
  const dispatch = useDispatch();
  const likes = useSelector((s) => s.shopping.likes);
  return (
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
          onClick={() => dispatch(actions.toggleSaved(p.id))}
        >
          <Heart />
        </button>
      </div>
      <div className="row details">
        <div>
          <small>KEYFORM / {p.finish}</small>
          <h3>{p.name}</h3>
          <strong>{money(p.price)}</strong> <del>{money(p.mrp)}</del>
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
  );
}
function VariantDialog({ dialog, selected, go }) {
  const dispatch = useDispatch();
  return (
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
            dispatch(
              actions.add({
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
  );
}
export default function Catalog({ go, page }) {
  const likes = useSelector((s) => s.shopping.likes);
  const [query, search] = useState(""),
    [size, filter] = useState(0),
    [sort, sortBy] = useState("Featured");
  const [selected, pick] = useState(null);
  const dialog = useRef(null);
  const [loading, load] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => load(false), 350);
    return () => clearTimeout(timer);
  }, []);
  function choose(p) {
    pick(p);
    dialog.current.showModal();
  }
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
  return (
    <>
      {page === "Shop" && <Hero choose={choose} />}
      <main>
        <div className="row toolbar">
          <h2>
            {page === "Shop" ? "Keyboards" : "Saved"} <sup>({list.length})</sup>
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
            <button key={n} aria-pressed={size === n} onClick={() => filter(n)}>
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
              <ProductCard key={p.id} p={p} choose={choose} />
            ))}
          </div>
        )}
      </main>
      <VariantDialog dialog={dialog} selected={selected} go={go} />
    </>
  );
}
