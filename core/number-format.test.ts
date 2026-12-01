import { describe, expect, it } from "vitest";
import { formatNumberDisplay } from "./number-format";

describe("fx-580VN X number display setup", () => {
  it("supports Norm1 and Norm2 thresholds", () => {
    expect(formatNumberDisplay("0.001", { mode: "NORM1", digits: 2 })).toBe("1.000000000e-3");
    expect(formatNumberDisplay("0.001", { mode: "NORM2", digits: 2 })).toBe("0.001");
    expect(formatNumberDisplay("0.0000000001", { mode: "NORM2", digits: 2 })).toBe("1.000000000e-10");
    expect(formatNumberDisplay("12345678901", { mode: "NORM2", digits: 2 })).toBe("1.234567890e+10");
  });

  it("supports FIX decimal places from zero to nine", () => {
    expect(formatNumberDisplay("2.3456", { mode: "FIX", digits: 2 })).toBe("2.35");
    expect(formatNumberDisplay("2.3456", { mode: "FIX", digits: 0 })).toBe("2");
    expect(formatNumberDisplay("2.3", { mode: "FIX", digits: 4 })).toBe("2.3000");
  });

  it("supports SCI significant digits", () => {
    expect(formatNumberDisplay("12345", { mode: "SCI", digits: 2 })).toBe("1.23e+4");
    expect(formatNumberDisplay("0.0012345", { mode: "SCI", digits: 3 })).toBe("1.234e-3");
  });

  it("preserves exact fractions and nonnumeric display results", () => {
    expect(formatNumberDisplay("1/3", { mode: "FIX", digits: 2 })).toBe("1/3");
    expect(formatNumberDisplay("2 R 1", { mode: "SCI", digits: 2 })).toBe("2 R 1");
    expect(formatNumberDisplay("Math ERROR", { mode: "FIX", digits: 2 })).toBe("Math ERROR");
  });
});
