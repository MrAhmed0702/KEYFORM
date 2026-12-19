import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  for (const width of [1440, 360]) {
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
            "Bag 2",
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
      if (!process.argv.includes("--screenshots")) return;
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
    await click("Shop Axis 75");
    await click("Add to bag · ₹4,499");
    await click("Increase");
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
    await page.close();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
