import { describe, expect, it } from "vitest";
import { formatSexagesimal, fromSexagesimal, toSexagesimal } from "./sexagesimal";

describe("fx-580VN X sexagesimal conversion", () => {
  it("converts decimal degrees to degrees, minutes and seconds", () => {
    const result = toSexagesimal(2.255);
    expect(result).toEqual({ sign: 1, degrees: 2, minutes: 15, seconds: 18 });
    expect(formatSexagesimal(result)).toBe("2° 15′ 18.00″");
  });

  it("converts sexagesimal values back to decimal degrees", () => {
    expect(fromSexagesimal(2, 15, 18)).toBeCloseTo(2.255, 12);
    expect(fromSexagesimal(-2, 15, 18)).toBeCloseTo(-2.255, 12);
  });

  it("preserves negative values smaller than one degree", () => {
    const result = toSexagesimal(-0.5);
    expect(result).toEqual({ sign: -1, degrees: 0, minutes: 30, seconds: 0 });
    expect(fromSexagesimal(-0, 30, 0)).toBeCloseTo(-0.5, 12);
  });

  it("carries rounded seconds and minutes correctly", () => {
    expect(toSexagesimal(1 + 59 / 60 + 59.999 / 3600)).toEqual({
      sign: 1, degrees: 2, minutes: 0, seconds: 0,
    });
  });

  it("rejects invalid sexagesimal fields and calculator ranges", () => {
    expect(() => toSexagesimal(Number.NaN)).toThrow("Math ERROR");
    expect(() => toSexagesimal(10_000_000)).toThrow("Math ERROR");
    expect(() => fromSexagesimal(1, 60, 0)).toThrow("Math ERROR");
    expect(() => fromSexagesimal(1, 0, 60)).toThrow("Math ERROR");
    expect(() => fromSexagesimal(10_000_000, 0, 0)).toThrow("Math ERROR");
  });
});
