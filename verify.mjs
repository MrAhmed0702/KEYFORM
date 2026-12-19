import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const width of [1440, 360, 390, 768, 1024]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 360 ? 800 : 960 },
    });
    page.setDefaultTimeout(4000);
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      page
        .getByRole(
          [
            "Keyboards",

            "View coupons",
            "Checkout",
            "Continue shopping",
          ].includes(name)
            ? "link"
            : "button",
          { name, exact: true },
        )
        .click();
    const snap = async (name) => {
      await page
        .getByRole("heading", {
          name: {
            catalogue: "Axis 75.",
            bag: "Shopping bag",
            checkout: "Checkout",
            coupons: "Coupons",
            success: "Order confirmed.",
          }[name],
          exact: true,
        })
        .first()
        .waitFor();
      if (name === "catalogue")
        await page
          .getByRole("button", { name: "Add Axis 75", exact: true })
          .waitFor();
      if (name === "success")
        await page
          .locator(".success")
          .evaluate((el) =>
            Promise.all(el.getAnimations().map((a) => a.finished)),
          );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (
        ![360, 1440].includes(width) ||
        !process.argv.includes("--screenshots")
      )
        return;
      const original = page.viewportSize();
      const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      if (name !== "catalogue") await page.setViewportSize({ width, height });
      await page.screenshot({ path: "screens/" + width + "-" + name + ".png" });
      await page.setViewportSize(original);
    };
    await page.goto("http://127.0.0.1:5173/");
    await snap("catalogue");
    if (width === 1440) {
      console.log(
        "Rendered keyboard SVG nodes:",
        await page.locator("svg.board *").count(),
      );
      await page.getByRole("link", { name: "Search", exact: true }).click();
      const search = page.getByRole("searchbox");
      await search.fill("missing");
      await page.getByText("No matching keyboards").waitFor();
      await search.fill("");
      await page.getByRole("article").first().waitFor();
      await page.getByLabel("Sort by").selectOption("Price ↑");
      await page.getByRole("article").first().getByText("Lite 60").waitFor();
      await page.getByLabel("Sort by").selectOption("Featured");
      await page.getByRole("article").first().getByText("Axis 75").waitFor();
      await click("Save Axis 75");
      await page.reload();
      await page
        .getByRole("button", { name: "Save Axis 75", pressed: true })
        .waitFor();
      await click("Save Axis 75");
    }
    const shop = page.getByRole("button", { name: "Shop Axis 75" });
    await shop.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    assert(await shop.evaluate((el) => el === document.activeElement));
    await click("Shop Axis 75");
    await click("Add to bag · ₹4,499");
    await click("Increase Axis 75, Linear Red");
    await page.reload();
    await page.getByRole("heading", { name: "Shopping bag" }).waitFor();
    assert(page.url().endsWith("/bag"));
    await click("View coupons");
    await snap("coupons");
    await click("Save ₹900");
    await snap("bag");
    await click("Checkout");
    const pay = page.getByRole("button", { name: "Pay ₹8,098" });
    assert(await pay.isDisabled());
    assert(
      await page.getByRole("radio", { name: /Cash on delivery/ }).isDisabled(),
    );
    await page.getByLabel("UPI ID").fill("invalid");
    assert(await pay.isDisabled());
    await page.getByText("Card", { exact: true }).click();
    await click("Visa");
    await page.getByLabel("Expiry MM/YY").fill("0120");
    await page.getByLabel("CVV").fill("123");
    await page.getByLabel("Name on card").fill("Test Name");
    assert(await pay.isDisabled());
    await page.getByLabel("Expiry MM/YY").fill("1235");
    assert(await pay.isEnabled());
    await page.getByText("Net banking", { exact: true }).click();
    assert(await pay.isDisabled());
    await click("HDFC Bank");
    assert(await pay.isEnabled());
    await page.getByText("UPI", { exact: true }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByLabel("UPI ID").fill("fail@upi");
    await pay.click();
    assert(
      await page.getByRole("button", { name: "Processing…" }).isDisabled(),
    );
    await page.getByText(/Payment declined/).waitFor();
    await click("Google Pay");
    await snap("checkout");
    await click("Pay ₹8,098");
    await page.getByText("Order confirmed.").waitFor();
    await snap("success");
    await page.reload();
    await page.getByText("Order confirmed.").waitFor();
    await click("Continue shopping");
    await page.getByRole("link", { name: "Bag 0" }).waitFor();
    await page.getByRole("button", { name: "75%", exact: true }).click();
    await page.reload();
    await page.getByRole("button", { name: "75%", pressed: true }).waitFor();
    await page.getByRole("link", { name: "Saved keyboards" }).click();
    await page.waitForURL("**/saved");
    await page.goBack();
    await page.getByRole("button", { name: "75%", pressed: true }).waitFor();
    await page.goForward();
    await page.waitForURL("**/saved");
    await page.goto("http://127.0.0.1:5173/checkout");
    await page.getByText("Your bag is empty").waitFor();
    if (width === 1440) {
      for (const method of ["Card", "Net banking", "Cash on delivery"]) {
        await page.goto("http://127.0.0.1:5173/");
        await click("Shop Axis 75");
        await click("Add to bag · ₹4,499");
        await click("Checkout");
        if (method === "Card") {
          await page.getByLabel("Delivery address").selectOption("");
          await page.getByLabel("Full name").fill("Test Person");
          await page.getByLabel("Street and building").fill("Demo Road");
          await page.getByLabel("City").fill("Mumbai");
          await page.getByLabel("PIN code").fill("000000");
          await click("Save address");
          assert(await page.getByLabel("PIN code").isVisible());
          await page.getByLabel("PIN code").fill("400050");
          await click("Save address");
          await page
            .getByText("Test Person, Demo Road, Mumbai, 400050", {
              exact: true,
            })
            .last()
            .waitFor();
        }
        await page.getByRole("radio", { name: new RegExp(method) }).check();
        if (method === "Card") {
          await click("RuPay");
          await page.getByLabel("Expiry MM/YY").fill("1235");
          await page.getByLabel("CVV").fill("123");
          await page.getByLabel("Name on card").fill("Demo Cardholder");
        }
        if (method === "Net banking") await click("ICICI Bank");
        await click(
          method === "Cash on delivery" ? "Place order · ₹4,499" : "Pay ₹4,499",
        );
        await page.getByText("Order confirmed.").waitFor();
        const stored = await page.evaluate(() =>
          JSON.stringify([localStorage, sessionStorage]),
        );
        assert(
          !/6070000000000000|Demo Cardholder|Test Person|fail@upi|cvv/.test(
            stored,
          ),
        );
      }
    }
    if (width === 360) {
      await page.evaluate(() =>
        localStorage.setItem(
          "keyform",
          JSON.stringify({
            items: [
              null,
              { id: 999, qty: 1 },
              { id: 0, qty: 2, variant: "Linear Red" },
            ],
            likes: [0],
            code: "DUO900",
          }),
        ),
      );
      await page.goto("http://127.0.0.1:5173/bag");
      await page.getByText("₹8,098").waitFor();
      await click("Decrease Axis 75, Linear Red");
      assert.equal(await page.getByText("Remove DUO900").count(), 0);
      await click("View coupons");
      await page.getByLabel("Coupon code").fill("  duo900 ");
      await click("Apply");
      await page
        .getByRole("alert")
        .filter({ hasText: /more to unlock/ })
        .waitFor();
      await page.getByLabel("Coupon code").fill("  save200 ");
      await click("Apply");
      await page.getByText("₹4,299").waitFor();
      await click("Remove SAVE200");
      await click("Remove Axis 75, Linear Red");
      await page.getByText("Your bag is empty").waitFor();
    }
    await page.close();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
