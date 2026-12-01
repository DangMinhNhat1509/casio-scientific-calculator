import { describe, expect, it } from "vitest";
import { calculateExpression } from "./calculate";

describe("integrated calculator result formatting", () => {
  it("keeps common fractions exact", () => {
    expect(calculateExpression("1/3+1/3")).toBe("2/3");
  });
  it("formats exact decimal input as decimal output", () => {
    expect(calculateExpression("0.1+0.2")).toBe("0.3");
  });
  it("keeps negative integer powers exact", () => {
    expect(calculateExpression("2^-3")).toBe("1/8");
  });
  it("falls back to the scientific evaluator for trigonometry", () => {
    expect(calculateExpression("sin(30)", "DEG")).toBe("0.5");
  });
  it("preserves scientific function evaluation in radians", () => {
    expect(Number(calculateExpression("sin(pi/6)", "RAD"))).toBeCloseTo(0.5);
  });
  it("maps division by zero to calculator math error", () => {
    expect(() => calculateExpression("1/0")).toThrow("Math ERROR");
  });
});
