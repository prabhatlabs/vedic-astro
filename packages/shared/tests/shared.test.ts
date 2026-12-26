import { describe, expect, test } from "bun:test";
import { GRAHAS, PRODUCTS, RASHIS } from "../src/index.ts";

describe("shared contracts", () => {
  test("exports the domain names and catalog products", () => {
    expect(GRAHAS).toHaveLength(9);
    expect(RASHIS).toHaveLength(12);
    expect(PRODUCTS).toContain("kundli");
    expect(PRODUCTS).toContain("matching");
    expect(PRODUCTS).toContain("business");
  });
});
