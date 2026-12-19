import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const size = { width: 1366, height: 900 };
const page = await browser.newPage({
  viewport: size,
  recordVideo: { dir: "node_modules/.cache/video", size },
});
const pause = (ms = 3000) => page.waitForTimeout(ms);
const click = async (name) => {
  const button = page.getByRole(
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
  );
  await button.hover();
  await pause(500);
  await button.click();
  await pause();
};
page.setDefaultTimeout(5000);
try {
  await page.goto("http://127.0.0.1:5173/");
  await pause();
  await click("Next model");
  await click("Keyboards");
  await click("75%");
  await click("Save Axis 75");
  await click("Add Axis 75");
  await page.locator("dialog select").selectOption("Tactile Brown");
  await pause();
  await click("Add to bag · ₹4,499");
  await click("Increase");
  await click("View coupons");
  await page
    .getByLabel("Coupon code")
    .pressSequentially("DUO900", { delay: 300 });
  await pause(1500);
  await click("Apply");
  await click("Checkout");
  await page.getByText("Card", { exact: true }).click();
  await page.mouse.wheel(0, 350);
  await pause();
  await click("Mastercard");
  await page.getByText("UPI", { exact: true }).click();
  await pause();
  await page.getByLabel("UPI ID").pressSequentially("fail@upi", { delay: 220 });
  await pause(1200);
  await click("Pay ₹8,098");
  await click("PhonePe");
  await click("Pay ₹8,098");
  await page.getByText("Order confirmed.").waitFor();
  await pause(4000);
  await click("Continue shopping");
  await page.close();
  await page.video().saveAs("KEYFORM-demo.webm");
} finally {
  await browser.close();
}
