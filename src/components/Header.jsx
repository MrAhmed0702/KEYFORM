import {
  selectCount,
  selectWishlistIds,
} from "../features/shopping/shoppingSelectors";
import { Link } from "react-router";
import { ShoppingBag, Heart, Search } from "lucide-react";
import { useSelector } from "react-redux";
import styles from "./Header.module.css";

export default function Header() {
  const likes = useSelector(selectWishlistIds);
  const count = useSelector(selectCount);
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Primary">
        <Link className={styles.logo} to="/">
          <i className={styles.logoMark} aria-hidden="true" />
          KEYFORM
        </Link>
        <Link className={styles.navlink} to="/#keyboards">
          Keyboards
        </Link>
        <div className={styles.push} />
        <Link className="icon-btn" aria-label="Search" to="/#search">
          <Search />
        </Link>
        <Link
          className={`icon-btn ${styles.savedIcon}`}
          aria-label="Saved keyboards"
          to="/saved"
        >
          <Heart fill={likes.length ? "currentColor" : "none"} />
          {likes.length > 0 && (
            <span className={styles.navDot} aria-hidden="true" />
          )}
        </Link>
        <Link className={styles.bag} to="/bag">
          <ShoppingBag /> Bag{" "}
          <b className={styles.bagCount} aria-live="polite" aria-atomic="true">
            {count}
          </b>
        </Link>
      </nav>
    </header>
  );
}
