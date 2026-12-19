export const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Yes Bank",
];
export const testCards = {
  4111111111111111: "Visa",
  5555555555554444: "Mastercard",
  6070000000000000: "RuPay",
};
export const validUpi = (upi) =>
  /^[a-z0-9][a-z0-9._-]{1,63}@[a-z][a-z0-9]{1,30}$/i.test(upi);
export function currentExpiry(expiry, now) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return false;
  const [month, year] = expiry.split("/").map(Number);
  return Date.UTC(2000 + year, month, 1) - 330 * 60000 > now;
}
export function cardErrors({ number, expiry, cvv, name }, now) {
  const errors = {};
  if (!/^\d{16}$/.test(number) || !testCards[number])
    errors.number = "Select one of the test cards above.";
  if (!currentExpiry(expiry, now))
    errors.expiry = "Enter a valid, unexpired month and year.";
  if (!/^\d{3}$/.test(cvv)) errors.cvv = "Enter three test digits.";
  if (
    !/^\p{L}[\p{L}\p{M} .’\x27-]*$/u.test(name.trim()) ||
    (name.match(/\p{L}/gu) || []).length < 2
  )
    errors.name = "Enter the name on the test card.";
  return errors;
}
