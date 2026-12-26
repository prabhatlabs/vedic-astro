import { describe, expect, test } from "bun:test";
import { formatInsightFact, formatInsightText } from "../src/lib/insightFormat.ts";

describe("insight formatting", () => {
  test("formats ISO timestamps in the birth timezone", () => {
    expect(formatInsightText("2026-12-12T15:29:26.932Z to 2027-06-20T15:29:26.932Z", "Asia/Kolkata")).toBe(
      "12 Dec 2026, 20:59 to 20 Jun 2027, 20:59",
    );
  });

  test("formats date-only values and snake_case properties", () => {
    expect(formatInsightText("Surya Mahadasha (2032-11-22 to 2038-10-22)", "Asia/Kolkata")).toBe(
      "Surya Mahadasha (22 Nov 2032 to 22 Oct 2038)",
    );
    expect(
      formatInsightFact(
        "nama_akshara: nakshatra Jyeshtha, pada 4, syllable Yu, given_name Prabhat Mishra, match does_not_match",
      ),
    ).toBe("Nama Akshara: nakshatra Jyeshtha, pada 4, syllable Yu, given name Prabhat Mishra, match does not match");
  });

  test("humanizes dotted dasha keys and boolean flags", () => {
    expect(
      formatInsightFact("focus.pratyantardasha: Shukra.Shani.Shukra, 2026-12-12T15:29:26.932Z, current true", "Asia/Kolkata"),
    ).toBe("Focus Pratyantardasha: Shukra Shani Shukra, 12 Dec 2026, 20:59, current yes");
  });

  test("does not split ISO timestamps on the time colon", () => {
    expect(formatInsightFact("evaluation_at 2026-12-26T01:48:13.673Z", "Asia/Kolkata")).toBe(
      "evaluation at 26 Dec 2026, 07:18",
    );
    expect(
      formatInsightText("SHUKRA.SHANI.SHUKRA 2026-12-12T15:29:26.932Z TO 2027-06-20T15:29:26.932Z", "Asia/Kolkata"),
    ).toBe("SHUKRA SHANI SHUKRA 12 Dec 2026, 20:59 TO 20 Jun 2027, 20:59");
  });
});
