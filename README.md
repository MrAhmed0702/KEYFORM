# KEYFORM

A responsive mechanical keyboard shop built for the Quickeee engineering assignment. All orders and payments are simulations. Use fictional details only.

## Run locally

Use Node 24 and npm. Run these commands from the repository root.

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. Run `npm run lint` and `npm run build` before deployment. The static site is in `dist`. No server, keys or environment variables are needed in production.

## Try the flow

1. Browse the 75% boards, choose Axis 75 and pick a switch. Add two units for ₹8,998.
2. Apply DUO900. The payable total is ₹8,098. Reducing the quantity to one removes the ineligible coupon.
3. Enter fail@upi to simulate a decline. Choose a UPI app to fill a valid demo ID and retry.
4. For card checkout, select a test card, enter a future MM/YY, three test digits and a fictional name. Only the three preset numbers work. Card fields live only in component memory.
5. Try Lite 60 for a ₹899 subtotal, ₹49 delivery and cash on delivery.

## Design and engineering decisions

The orange logo borrows its angle from the rows of a tilted keyboard. The same accent picks out the Escape key and discounts. Neutral surfaces make it easier to compare finishes. The original SVG illustrations share a key drawing function and layout definitions, so the product artwork works offline and stays sharp at different sizes.

React Router maps the catalogue, saved keyboards, bag, coupons, checkout and confirmation to URLs. React.lazy splits the screens into separate chunks. Static hosting needs an index.html fallback for deep links. Vercel rewrites are included.

## Shopping architecture

Start with [main.jsx](src/main.jsx). It creates the Redux store, starts coupon monitoring and makes the store available to React through Provider. One shopping slice keeps the cart, coupon, wishlist and most recent order together. A successful purchase creates a receipt and clears the cart in one Redux update.

### Trace a quantity change

1. [Bag.jsx](src/pages/Bag.jsx) dispatches `actions.edit({ line, qty: 1 })`. A line is identified by product ID and switch variant.
2. [shoppingSlice.js](src/features/shopping/shoppingSlice.js) uses `prepareWithTimestamp` when the action is created. The payload describes the edit. The extra field `action.meta.now` records when it happened. Replaying that action later gives the same coupon decision.
3. The reducer edits the line and calls `reconcileCoupon`. Going from two Axis 75 boards to one reduces the subtotal from ₹8,998 to ₹4,499. DUO900 requires ₹7,500, so the reducer clears the code.
4. [shoppingSelectors.js](src/features/shopping/shoppingSelectors.js) passes items, coupon code and time to [bill](src/domain/pricing.js). The UI reads the discount and amount due from the returned summary. Saving a favourite leaves those inputs unchanged, so the selector can reuse the summary.
5. [app/store.js](src/app/store.js) registers a subscription. Redux calls this function after dispatch. It compares the previous and current shopping state and saves only changed groups of data. [persistence.js](src/utils/persistence.js) accepts both the original unversioned bags and version 1 under the localStorage key `keyform`. It validates quantities, IDs and switches, merges matching lines and checks the coupon again on startup.

### When time passes

[couponExpiry.js](src/features/shopping/couponExpiry.js) schedules a refresh at the next expiry. Browsers limit timer delays to about 24.9 days, so longer waits use shorter intervals. A background tab may run timers late. The monitor checks again on `visibilitychange` when the tab becomes visible. It also checks on `pageshow` because Back or Forward can restore a frozen page without restarting the app. Its cleanup function clears the timer and removes both listeners during development reloads.

### When payment finishes

[shoppingThunks.js](src/features/shopping/shoppingThunks.js) creates an order ID and dispatches the completion action. The reducer checks the amount and COD eligibility before copying the purchased items and clearing the bag. The thunk checks the resulting receipt ID and returns it on success or `false` on rejection. A repeat attempt against an empty bag cannot complete. [receiptStorage.js](src/utils/receiptStorage.js) saves only the latest receipt in sessionStorage under `keyform-receipt`. It preserves the original product names and prices across refreshes in the same tab.

Checkout owns the temporary address and payment fields. A single pending timer simulates payment and is cancelled when the shopper leaves. Completion checks the original amount against a new quote. If it changed the shopper must confirm again.

The bag, coupon code and saved items persist in localStorage. Each line combines model and switch type. Changing to an existing combination merges quantities. Prices use whole rupees. Percentage discounts round to the nearest rupee before the cap applies. Eligibility and delivery use the discounted product subtotal before coupons. Delivery is free above ₹999. Cash on delivery uses the final payable amount and requires less than ₹5,000.

## Verification and presentation

Run `npm test` for Vitest domain and Redux tests. With Chrome installed and Vite running at http://127.0.0.1:5173, run `npm run test:e2e` for Playwright checks at 360, 390, 768, 1024 and 1440 pixels. Use `npm run screenshots` to refresh [screenshots](screens). Run `npx playwright install ffmpeg` once before `node walkthrough.mjs` to record the [walkthrough](KEYFORM-demo.webm).

## Trade-offs and next steps

Routing and Redux increase initial JavaScript size. They give the browser usable history and make checkout state transitions independently testable. New addresses last only for the current checkout. The bank directory is a sample and app selections simulate UPI IDs. The boards are illustrations rather than manufacturing diagrams. With more time I would compare switch sounds, and test the checkout with screen-reader users.

AI assistance was used for implementation, original SVG artwork, automated browser checks and documentation.
