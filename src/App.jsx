import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import Bag from "./pages/Bag";
import Coupons from "./pages/Coupons";
import Success from "./pages/Success";
import Checkout from "./Checkout";
import "./App.css";
const screens = {
  Shop: Catalog,
  Saved: Catalog,
  Bag,
  Coupons,
  Checkout,
  Success,
};
export default function App() {
  const [page, show] = useState("Shop");
  const Screen = screens[page];
  function go(destination) {
    show(destination);
    window.scrollTo(0, 0);
  }
  const shopping = Screen === Catalog;
  return (
    <>
      <Header go={go} />
      {shopping ? (
        <Catalog key={page} page={page} go={go} />
      ) : (
        <main>
          {!shopping && page !== "Success" && (
            <button
              className="back"
              onClick={() => go(page === "Bag" ? "Shop" : "Bag")}
            >
              <ArrowLeft /> {page === "Bag" ? "All keyboards" : "Back to bag"}
            </button>
          )}
          <Screen go={go} />
        </main>
      )}
      <footer>
        Made with <span>♥</span> by Ahmed Mohammed Mochi
      </footer>
    </>
  );
}
