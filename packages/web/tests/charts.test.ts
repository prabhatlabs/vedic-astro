import { describe, expect, test } from "bun:test";
import { northIndianHouse, rashiForHouse } from "../src/lib/northIndian.ts";
import { southIndianCell } from "../src/lib/southIndian.ts";
import { formatDegree } from "../src/lib/format.ts";

describe("kundli chart geometry", () => {
  test("places house 1 at the top and counts rashis from Kanya lagna", () => {
    expect(northIndianHouse(1).sign.y).toBeLessThan(northIndianHouse(7).sign.y);
    expect(rashiForHouse(5, 1)).toBe(6);
    expect(rashiForHouse(5, 3)).toBe(8);
    expect(rashiForHouse(5, 8)).toBe(1);
  });

  test("keeps South Indian signs in fixed cells", () => {
    expect(southIndianCell(0)).toEqual({ rashiIndex: 0, row: 0, col: 1 });
    expect(southIndianCell(5)).toEqual({ rashiIndex: 5, row: 3, col: 3 });
    expect(southIndianCell(11)).toEqual({ rashiIndex: 11, row: 0, col: 0 });
  });

  test("formats degree splits for the planetary table", () => {
    expect(formatDegree({ degree: 26, minute: 0, second: 56.2 })).toBe("26° 00' 56\"");
  });
});
