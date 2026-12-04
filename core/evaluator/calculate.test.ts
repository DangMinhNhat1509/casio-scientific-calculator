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
  it("evaluates absolute value, powers, and factorial key expressions exactly", () => {
    expect(calculateExpression("abs(-7/3)")).toBe("7/3");
    expect(calculateExpression("5!")).toBe("120");
    expect(calculateExpression("3^3")).toBe("27");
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
  it("evaluates stored variables exactly", () => {
    const variables = { a: new Rational(7n, 3n), x: new Rational(4n) };
    expect(calculateExpression("2a+x", "DEG", variables)).toBe("26/3");
  });

  it("evaluates the red PreAns entry from the previous answer memory", () => {
    expect(calculateExpression("PreAns", "DEG", toExactMemory({}, "9", "5"))).toBe("5");
  });
  it("distinguishes the stored E variable from Euler's constant", () => {
    expect(calculateExpression("E+1", "DEG", { e: new Rational(4n) })).toBe("5");
    expect(Number(calculateExpression("e"))).toBeCloseTo(Math.E);
  });
  it("resolves variables in scientific functions", () => {
    expect(calculateExpression("sin(a)", "DEG", { a: new Rational(30n) })).toBe("0.5");
  });
  it("maps unknown variables to a calculator error", () => {
    expect(() => calculateExpression("a+1")).toThrow("Math ERROR");
  });
  it("supports exact integer utilities and number theory", () => {
    expect(calculateExpression("gcd(84,30)")).toBe("6");
    expect(calculateExpression("lcm(12,18)")).toBe("36");
    expect(calculateExpression("mod(-7,4)")).toBe("1");
    expect(calculateExpression("int(-7/3)")).toBe("-2");
    expect(calculateExpression("intg(-7/3)")).toBe("-3");
  });
  it("supports arbitrary-base logarithms and hyperbolic functions", () => {
    expect(Number(calculateExpression("log(8,2)"))).toBeCloseTo(3);
    expect(Number(calculateExpression("sinh(0)"))).toBe(0);
    expect(Number(calculateExpression("atanh(0.5)"))).toBeCloseTo(Math.atanh(0.5));
  });
  it("maps invalid combinations to calculator math error", () => {
    expect(() => calculateExpression("nCr(5,7)")).toThrow("Math ERROR");
  });
  it("evaluates Ans and independent M registers", () => {
    const registers = { ans: new Rational(12n), m: new Rational(5n) };
    expect(calculateExpression("ans+m", "DEG", registers)).toBe("17");
  });
  it("maps division by zero to calculator math error", () => {
    expect(() => calculateExpression("1/0")).toThrow("Math ERROR");
  });
});
