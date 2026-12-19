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
      <nav>
        <Link className="logo" to="/">
          <i />
          KEYFORM
        </Link>
        <Link className="navlink" to="/#keyboards">
          Keyboards
        </Link>
        <div className="push" />
        <Link aria-label="Search" to="/#search">
          <Search />
        </Link>
        <Link aria-label="Saved keyboards" to="/saved">
          <Heart fill={likes.length ? "currentColor" : "none"} />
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
