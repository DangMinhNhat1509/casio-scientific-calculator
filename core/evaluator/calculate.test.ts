import { describe, expect, it } from "vitest";
import { calculateExpression } from "./calculate";

describe("integrated calculator result formatting", () => {
  it("keeps common fractions exact", () => {
    expect(calculateExpression("1/3+1/3")).toBe("2/3");
  });
  it("formats exact decimal input as decimal output", () => {
    expect(calculateExpression("0.1+0.2")).toBe("0.3");
  });
  it("falls back for non-integer powers", () => {
    expect(Number(calculateExpression("2^0.5"))).toBeCloseTo(Math.SQRT2);
  });
  it("keeps negative integer powers exact", () => {
    expect(calculateExpression("2^-3")).toBe("1/8");
  });
  it("routes roots, permutations, and combinations through exact arithmetic", () => {
    expect(calculateExpression("sqrt(81/16)")).toBe("9/4");
    expect(calculateExpression("nPr(10,3)")).toBe("720");
    expect(calculateExpression("nCr(10,3)")).toBe("120");
  });
  it("falls back to the scientific evaluator for non-rational roots", () => {
    expect(Number(calculateExpression("sqrt(2)"))).toBeCloseTo(Math.SQRT2);
  });
  it("falls back to the scientific evaluator for trigonometry", () => {
    expect(calculateExpression("sin(30)", "DEG")).toBe("0.5");
  });
  it("preserves scientific function evaluation in radians", () => {
    expect(Number(calculateExpression("sin(pi/6)", "RAD"))).toBeCloseTo(0.5);
  });
  it("maps invalid combinations to calculator math error", () => {
    expect(() => calculateExpression("nCr(5,7)")).toThrow("Math ERROR");
  });
  it("maps division by zero to calculator math error", () => {
    expect(() => calculateExpression("1/0")).toThrow("Math ERROR");
  });
});
