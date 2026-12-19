import {
  selectCount,
  selectWishlistIds,
} from "../features/shopping/shoppingSelectors";
import { Link } from "react-router";
import { ShoppingBag, Heart, Search } from "lucide-react";
import { useSelector } from "react-redux";

export default function Header() {
  const likes = useSelector(selectWishlistIds);
  const count = useSelector(selectCount);
  return (
    <header>
      <nav aria-label="Primary">
        <Link className="logo" to="/">
          <i aria-hidden="true" />
          KEYFORM
        </Link>
        <Link className="navlink" to="/#keyboards">
          Keyboards
        </Link>
        <div className="push" />
        <Link className="icon-link" aria-label="Search" to="/#search">
          <Search />
        </Link>
        <Link className="icon-link" aria-label="Saved keyboards" to="/saved">
          <Heart fill={likes.length ? "currentColor" : "none"} />
          {likes.length > 0 && <span className="nav-dot" aria-hidden="true" />}
        </Link>
        <Link className="bag" to="/bag">
          <ShoppingBag /> Bag{" "}
          <b aria-live="polite" aria-atomic="true">
            {count}
          </b>
        </Link>
      </nav>
    </header>
  );
}
