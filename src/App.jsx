import {
  selectOrder,
  selectCartItems,
} from "./features/shopping/shoppingSelectors";
import { lazy, useState, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  Outlet,
  useLocation,
  useParams,
} from "react-router";
import { ArrowLeft } from "lucide-react";
import { useSelector } from "react-redux";
import Header from "./components/Header";
import styles from "./App.module.css";
const Catalog = lazy(() => import("./pages/Catalog"));
const Bag = lazy(() => import("./pages/Bag"));
const Coupons = lazy(() => import("./pages/Coupons"));
const Checkout = lazy(() => import("./Checkout"));
const Success = lazy(() => import("./pages/Success"));

function Receipt() {
  const { id } = useParams();
  const order = useSelector(selectOrder);
  return order?.id === id ? <Success /> : <Navigate replace to="/" />;
}
function ShoppingPage() {
  const { pathname } = useLocation();
  const hasItems = useSelector((state) => selectCartItems(state).length > 0);
  const cleanPath = pathname.replace(/\/$/, "").toLowerCase();
  const bag = cleanPath === "/bag";
  const checkout = cleanPath === "/checkout";
  const orderId = useSelector((state) => selectOrder(state)?.id);
  const [previousOrder] = useState(orderId);
  // Clearing the cart during completion must not trigger a competing bag redirect.
  if (!bag && !hasItems) {
    const completed = checkout && orderId && orderId !== previousOrder;
    return <Navigate replace to={completed ? "/success/" + orderId : "/bag"} />;
  }
  return (
    <main className={checkout ? styles.checkoutMain : undefined}>
      <Link className={styles.back} to={bag ? "/" : "/bag"}>
        <ArrowLeft />
        {bag ? "All keyboards" : "Back to bag"}
      </Link>
      <Outlet />
    </main>
  );
}
function Screens() {
  const previousPath = useRef(null);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (previousPath.current === pathname && !hash) return;
    previousPath.current = pathname;
    const main = document.querySelector("main");
    if (!main) return;
    const target =
      hash === "#search"
        ? document.getElementById("search")
        : main.querySelector("h1,h2");
    document.title =
      (main.querySelector("h1,h2")?.textContent || "Keyboards") + " | KEYFORM";
    if (target && (pathname !== "/" || hash)) {
      target.tabIndex = hash === "#search" ? 0 : -1;
      target.focus({ preventScroll: true });
    }
    if (hash === "#search" || hash === "#keyboards")
      main.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <Routes>
      <Route path="/" element={<Catalog page="Shop" />} />
      <Route path="/saved" element={<Catalog page="Saved" />} />
      <Route element={<ShoppingPage />}>
        <Route path="/bag" element={<Bag />} />
        <Route path="/coupons" element={<Coupons />} />
        <Route path="/checkout" element={<Checkout />} />
      </Route>
      <Route
        path="/success/:id"
        element={
          <main>
            <Receipt />
          </main>
        }
      />
      <Route
        path="*"
        element={
          <main>
            <h1>Page not found</h1>
            <Link to="/">Browse all keyboards</Link>
          </main>
        }
      />
    </Routes>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Suspense
        fallback={
          <main>
            <div className="panel" role="status">
              Loading KEYFORM…
            </div>
          </main>
        }
      >
        <Screens />
      </Suspense>
      <footer className={styles.footer}>
        Made with <span className={styles.footerHeart}>♥</span> by Ahmed
        Mohammed Mochi
      </footer>
    </BrowserRouter>
  );
}
