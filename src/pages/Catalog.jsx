import { selectWishlistIds } from "../features/shopping/shoppingSelectors";
import { actions } from "../features/shopping/shoppingSlice";
import { useNavigate, useSearchParams } from "react-router";
import { useState, useRef } from "react";
import { Heart, Search, Plus, X, ArrowRight, ArrowLeft } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { products, switches } from "../domain/products";
import { money } from "../money";
import Board from "../Board";
import { Empty } from "../components/Shared";
import styles from "./Catalog.module.css";

const featured = products.slice(0, 3);

function Hero({ choose }) {
  const [slide, feature] = useState(0);
  const [moved, markMoved] = useState(false);
  const hero = featured[slide];
  function go(next) {
    markMoved(true);
    feature((next + featured.length) % featured.length);
  }
  return (
    <section className={styles.hero} aria-label="Featured models">
      <div className={styles.wrap}>
        <div
          className={`${styles.copy} ${moved ? styles.copyAnimating : ""}`}
          key={hero.id}
        >
          <small className={`eyebrow ${styles.heroEyebrow}`}>
            <em className={styles.heroDot} aria-hidden="true" /> KEYFORM SERIES
            / 0{slide + 1}
          </small>
          <h1 className={styles.heroTitle} aria-live="polite">
            {hero.name}
            <span>.</span>
          </h1>
          <p>{hero.size}% layout. Hot-swappable. Built for feel.</p>
          <div className={styles.heroSpecs} aria-label="Specifications">
            <span className={styles.specChip}>{hero.finish}</span>
            <span className={`${styles.specChip} tabular`}>{hero.size}%</span>
            <span className={`${styles.specChip} tabular`}>
              {money(hero.price)}
            </span>
          </div>
          <button
            className={`primary ${styles.heroCta}`}
            onClick={() => choose(hero)}
          >
            Shop {hero.name} <ArrowRight />
          </button>
        </div>
        <div
          className={`${styles.art} ${moved ? styles.artAnimating : ""}`}
          key={"art-" + hero.id}
        >
          <Board p={hero} />
        </div>
        <div className={styles.controls}>
          <div className={styles.heroDots} aria-hidden="true">
            {featured.map((item, index) => (
              <span
                key={item.id}
                className={index === slide ? styles.dotActive : undefined}
              />
            ))}
          </div>
          <button aria-label="Previous model" onClick={() => go(slide - 1)}>
            <ArrowLeft />
          </button>
          <small className="tabular">0{slide + 1} / 03</small>
          <button aria-label="Next model" onClick={() => go(slide + 1)}>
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
    <article className={styles.card} key={p.id}>
      <div className={styles.photo}>
        <button
          className={styles.preview}
          aria-label={"Choose " + p.name}
          onClick={() => choose(p)}
        >
          <Board p={p} />
        </button>
        <small className={`discount-tag tabular ${styles.cardDiscount}`}>
          −{p.off}%
        </small>
        <button
          className={styles.love}
          aria-label={"Save " + p.name}
          aria-pressed={saved}
          onClick={() => dispatch(actions.toggleSaved(p.id))}
        >
          <Heart />
        </button>
      </div>
      <div className={styles.details}>
        <div className="spec-line">
          <span
            className="swatch"
            style={{ "--swatch": p.base, "--swatch-accent": p.accent }}
            aria-hidden="true"
          />
          <small>{p.finish}</small>
          <span className="spec-sep" aria-hidden="true">
            /
          </span>
          <small className="tabular">{p.size}%</small>
        </div>
        <div className={`row ${styles.cardFooter}`}>
          <div className={styles.cardMeta}>
            <h3>{p.name}</h3>
            <div className="price-line">
              <strong className="price tabular">{money(p.price)}</strong>
              <del className="tabular">{money(p.mrp)}</del>
            </div>
          </div>
          <button
            className={styles.addBtn}
            aria-label={"Add " + p.name}
            onClick={() => choose(p)}
          >
            <Plus />
          </button>
        </div>
      </div>
    </article>
  );
}

function VariantDialog({ dialog, selected }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label="Choose switches"
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <button
        type="button"
        aria-label="Close"
        className={`icon-btn ${styles.close}`}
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
          <div className={styles.dialogStage}>
            <Board p={selected} />
          </div>
          <div className="spec-line">
            <span
              className="swatch"
              style={{
                "--swatch": selected.base,
                "--swatch-accent": selected.accent,
              }}
              aria-hidden="true"
            />
            <small>{selected.finish}</small>
            <span className="spec-sep" aria-hidden="true">
              /
            </span>
            <small className="tabular">{selected.size}%</small>
            <small className="discount-tag tabular">−{selected.off}%</small>
          </div>
          <div className={`row ${styles.dialogHead}`}>
            <h2>{selected.name}</h2>
            <div className="price-line">
              <strong className="price tabular">
                {money(selected.price)}
              </strong>
              <del className="tabular">{money(selected.mrp)}</del>
            </div>
          </div>
          <label className={styles.dialogField}>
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
        <div className={styles.catalogHead}>
          <div className={`row ${styles.toolbar}`}>
            <Heading>
              {page === "Shop" ? "Keyboards" : "Saved"}{" "}
              <sup aria-live="polite">({list.length})</sup>
            </Heading>
            <label className={styles.search}>
              <Search aria-hidden="true" />
              <input
                id="search"
                type="search"
                placeholder="Search keyboards"
                aria-label="Search keyboards"
                value={query}
                onChange={(e) => update("q", e.target.value)}
              />
            </label>
            <label className={styles.sort}>
              <span className={styles.sortLabel}>Sort by</span>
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
            </label>
          </div>
          <div
            className={styles.filters}
            role="group"
            aria-label="Filter by layout"
          >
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
          <div className={styles.grid}>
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
