import { expect, test } from "bun:test";
import { formatDashaBalance, formatGuideRange, personalise } from "../src/lib/guideFormat.ts";

test("formats guide ranges in the birth timezone", () => {
  expect(formatGuideRange("2028-02-29T20:00:00Z", "2029-09-10T00:00:00Z", "Asia/Kolkata")).toBe("Mar 2028 to Sep 2029");
});

test("personalises with the first name", () => {
  expect(personalise("You are calm.", " Asha Rao ")).toBe("Asha, you are calm.");
  expect(personalise("You are calm.", "")).toBe("You are calm.");
});

test("formats dasha balance", () => {
  expect(formatDashaBalance(1088.6)).toBe("3y 0m 9d");
});
