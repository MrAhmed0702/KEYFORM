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

Redux Toolkit holds the shopping data in one slice so completing an order and emptying the cart are one update. The memoized summary depends on cart lines, coupon code and a timestamp. The store refreshes eligibility at expiry and when the tab becomes visible. src/domain contains the pure rules. src/persistence.js validates legacy numeric product IDs and versioned data before use. Prices come from the catalogue. Only the latest mock receipt is kept in sessionStorage.

Checkout owns the temporary address and payment fields. A single pending timer simulates payment and is cancelled when the shopper leaves. Completion checks the original amount against a new quote. If it changed the shopper must confirm again.

The bag, coupon code and saved items persist in localStorage. Each line combines model and switch type. Changing to an existing combination merges quantities. Prices use whole rupees. Percentage discounts round to the nearest rupee before the cap applies. Eligibility and delivery use the discounted product subtotal before coupons. Delivery is free above ₹999. Cash on delivery uses the final payable amount and requires less than ₹5,000.

## Verification and presentation

Run `npm test` for Vitest domain and Redux tests. With Chrome installed and Vite running at http://127.0.0.1:5173, run `npm run test:e2e` for Playwright checks at 360, 390, 768, 1024 and 1440 pixels. Use `npm run screenshots` to refresh [screenshots](screens). Run `npx playwright install ffmpeg` once before `node walkthrough.mjs` to record the [walkthrough](KEYFORM-demo.webm).

## Trade-offs and next steps

Routing and Redux increase initial JavaScript size. They give the browser usable history and make checkout state transitions independently testable. New addresses last only for the current checkout. The bank directory is a sample and app selections simulate UPI IDs. The boards are illustrations rather than manufacturing diagrams. With more time I would compare switch sounds, and test the checkout with screen-reader users.

AI assistance was used for implementation, original SVG artwork, automated browser checks and documentation.
