import { expect, it } from "vitest";
import {
  currentExpiry,
  validUpi,
  cardErrors,
  testCards,
} from "../src/domain/validation";
const now = Date.parse("2026-12-31T23:59:59.999+05:30");
it("validates expiry through the final millisecond in India", () => {
  expect(currentExpiry("12/26", now)).toBe(true);
  for (const value of ["12/26", "13/30", "00/30", "01/2", "wrong"])
    expect(currentExpiry(value, now + 1)).toBe(false);
});
it("accepts all demo brands and identifies field errors", () => {
  for (const number of Object.keys(testCards))
    expect(
      cardErrors({ name: "आशा", cvv: "123", number, expiry: "09/29" }, now),
    ).toEqual({});
  expect(
    Object.keys(
      cardErrors(
        { name: "A.", cvv: "12", number: "1234", expiry: "01/20" },
        now,
      ),
    ),
  ).toHaveLength(4);
});
it("validates mock UPI IDs", () => {
  for (const id of ["demo@ybl", "fail@upi"]) expect(validUpi(id)).toBe(true);
  for (const id of ["", "foo@", "@upi", "space here@upi", "foo@@upi"])
    expect(validUpi(id)).toBe(false);
});
