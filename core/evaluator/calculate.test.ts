import { describe, expect, it } from "vitest";
import { calculateExpression } from "./calculate";
import { Rational } from "../numeric/rational";
import { toExactMemory } from "../memory";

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
  it("evaluates percentage calculations exactly", () => {
    expect(calculateExpression("2%")).toBe("1/50");
    expect(calculateExpression("150*20%")).toBe("30");
    expect(calculateExpression("660/880%")).toBe("75");
    expect(calculateExpression("2500+2500*15%")).toBe("2875");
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
  it("falls back to the scientific evaluator for trigonometr¶»§q«^