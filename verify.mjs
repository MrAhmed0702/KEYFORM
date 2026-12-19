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
      page.getByRole("button", { name, exact: true }).click();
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
    await click("Bag 2");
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
    await click("Google Pay");
    await snap("checkout");
    await click("Pay ₹8,098");
    await page.getByText("Order confirmed.").waitFor();
    await snap("success");
    await click("Continue shopping");
    await page.getByRole("button", { name: "Bag 0" }).waitFor();
    await page.close();
    assert.deepEqual(errors, []);
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
