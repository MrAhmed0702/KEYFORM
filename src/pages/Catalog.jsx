import { selectWishlistIds } from "../features/shopping/shoppingSelectors";
import { actions } from "../features/shopping/shoppingSlice";
import { useNavigate, useSearchParams } from "react-router";
import { useState, useRef } from "react";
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
import { products, switches } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import { Empty } from "../components/Shared";
const featured = products.slice(0, 3);
function Hero({ choose }) {
  const [slide, feature] = useState(0);

  const hero = featured[slide];
  return (
    <section className="hero">
      <div className="wrap">
        <div className="copy">
          <small>
            <em /> KEYFORM SERIES &nbsp; / &nbsp; 0{slide + 1}
          </small>
          <h1 aria-live="polite">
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
            onClick={() =>
              feature((slide + featured.length - 1) % featured.length)
            }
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
  const saved = useSelector((state) => selectWishlistIds(state).includes(p.id));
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
          aria-pressed={saved}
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
function VariantDialog({ dialog, selected }) {
  const navigate = useNavigate();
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
            navigate("/bag");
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
export default function Catalog({ page }) {
  const likes = useSelector(selectWishlistIds);
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const layout = Number(params.get("layout"));
  const size = [60, 65, 75, 80].includes(layout) ? layout : 0;
  const sorts = {
    "price-asc": "Price ↑",
    "price-desc": "Price ↓",
    discount: "Discount",
  };
  const sort = Object.hasOwn(sorts, params.get("sort"))
    ? sorts[params.get("sort")]
    : "Featured";
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }
  const Heading = page === "Shop" ? "h2" : "h1";
  const [selected, pick] = useState(null);
  const dialog = useRef(null);
  function choose(p) {
    pick(p);
    dialog.current.showModal();
  }
  const needle = query.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (page !== "Saved" || likes.includes(p.id)) &&
      (!size || size === p.size) &&
      ("keyform " + p.name + " " + p.finish).toLowerCase().includes(needle),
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
      <main id="keyboards">
        <div className="row toolbar">
          <Heading>
            {page === "Shop" ? "Keyboards" : "Saved"}{" "}
            <sup aria-live="polite">({list.length})</sup>
          </Heading>
          <label className="search">
            <Search />
            <input
              id="search"
              type="search"
              placeholder="Search keyboards"
              aria-label="Search keyboards"
              value={query}
              onChange={(e) => update("q", e.target.value)}
            />
          </label>
          <label className="sort">
            Sort by
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) =>
                update(
                  "sort",
                  Object.keys(sorts).find((k) => sorts[k] === e.target.value),
                )
              }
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
              onClick={() => update("layout", n)}
            >
              {n ? n + "%" : "All layouts"}
            </button>
          ))}
        </div>
        {!list.length ? (
          <Empty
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
      <VariantDialog dialog={dialog} selected={selected} />
    </>
  );
}
