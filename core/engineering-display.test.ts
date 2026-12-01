import { describe, expect, it } from "vitest";
import { formatEngineeringNotation } from "./engineering-display";

describe("fx-580VN X ENG display", () => {
  it("uses exponents divisible by three for large values", () => {
    expect(formatEngineeringNotation("12345")).toBe("12.345×10^3");
    expect(formatEngineeringNotation("123456789")).toBe("123.456789×10^6");
  });

  it("uses exponents divisible by three for small values", () => {
    expect(formatEngineeringNotation("0.00123")).toBe("1.23×10^-3");
    expect(formatEngineeringNotation("0.000123")).toBe("123×10^-6");
  });

  it("preserves zero and nonnumeric display strings", () => {
    expect(formatEngineeringNotation("0")).toBe("0");
    expect(formatEngineeringNotation("Math ERROR")).toBe("Math ERROR");
    expect(formatEngineeringNotation("2 R 1")).toBe("2 R 1");
  });
});
