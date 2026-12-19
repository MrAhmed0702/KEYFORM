import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { makeStore } from "./app/store";
import { watchExpiry } from "./features/shopping/couponExpiry";
import "./styles/index.css";
import App from "./App.jsx";
const store = makeStore();
const stop = watchExpiry(store);
if (import.meta.hot) import.meta.hot.dispose(stop);
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
