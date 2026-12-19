import { ShoppingBag, Heart, Search } from "lucide-react";
import { useSelector } from "react-redux";
import { selectCount } from "../store";
export default function Header({ go }) {
  const likes = useSelector((s) => s.shopping.likes);
  const count = useSelector(selectCount);
  function browse() {
    go("Shop");
    requestAnimationFrame(() =>
      document.querySelector("main")?.scrollIntoView({ behavior: "smooth" }),
    );
  }
  return (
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
          <ShoppingBag /> Bag <b>{count}</b>
        </button>
      </nav>
    </header>
  );
}
