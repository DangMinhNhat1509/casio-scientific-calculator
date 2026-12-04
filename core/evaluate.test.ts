import { describe, expect, it, vi } from "vitest";
import { evaluateExpression, formatResult } from "./evaluate";

describe("fx-580VN X calculation foundation", () => {
  it("respects multiplication precedence", () => expect(evaluateExpression("2+3*4")).toBe(14));
  it("respects parentheses", () => expect(evaluateExpression("(2+3)*4")).toBe(20));
  it("handles unary minus before exponentiation", () => expect(evaluateExpression("-2^2")).toBe(-4));
  it("handles a negative base in parentheses", () => expect(evaluateExpression("(-2)^2")).toBe(4));
  it("uses right-associative exponentiation", () => expect(evaluateExpression("2^3^2")).toBe(512));
  it("supports implicit multiplication", () => expect(evaluateExpression("2(3+4)")).toBe(14));
  it("supports named constants", () => expect(evaluateExpression("2pi", "RAD")).toBeCloseTo(2*Math.PI));
  it("accepts the physical SHIFT + ×10ˣ π marking", () => expect(evaluateExpression("π", "RAD")).toBeCloseTo(Math.PI, 12));
  it("evaluates trig in degrees", () => expect(evaluateExpression("sin(30)", "DEG")).toBeCloseTo(0.5));
  it("evaluates trig in radians", () => expect(evaluateExpression("sin(pi/6)", "RAD")).toBeCloseTo(0.5));
  it("evaluates trig and inverse trig in gradians", () => {
    expect(evaluateExpression("sin(100)", "GRA")).toBeCloseTo(1, 12);
    expect(evaluateExpression("cos(200)", "GRA")).toBeCloseTo(-1, 12);
    expect(evaluateExpression("asin(1)", "GRA")).toBeCloseTo(100, 12);
  });
  it("returns Math ERROR at tangent singularities in every angle unit", () => {
    expect(() => evaluateExpression("tan(90)", "DEG")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(270)", "DEG")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(pi/2)", "RAD")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(3pi/2)", "RAD")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(100)", "GRA")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(300)", "GRA")).toThrow("Math ERROR");
    expect(evaluateExpression("tan(45)", "DEG")).toBeCloseTo(1, 12);
    expect(evaluateExpression("tan(50)", "GRA")).toBeCloseTo(1, 12);
  });
  it("enforces fx-580VN X trigonometric input limits", () => {
    expect(() => evaluateExpression("sin(9000000000)", "DEG")).toThrow("Math ERROR");
    expect(() => evaluateExpression("cos(157079632.7)", "RAD")).toThrow("Math ERROR");
    expect(() => evaluateExpression("tan(10000000000)", "GRA")).toThrow("Math ERROR");
    expect(evaluateExpression("sin(8999999999)", "DEG")).toBeDefined();
  });
  it("enforces inverse-trigonometric and hyperbolic domains", () => {
    expect(() => evaluateExpression("asin(1.0001)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("acos(-1.0001)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("sinh(230.2585093)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("acosh(0.999)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("atanh(0.99999999995)")).toThrow("Math ERROR");
    expect(Number.isFinite(evaluateExpression("atanh(0.9999999999)"))).toBe(true);
  });
  it("evaluates hyperbolic and inverse-hyperbolic functions", () => {
    expect(evaluateExpression("sinh(0)")).toBe(0);
    expect(evaluateExpression("cosh(0)")).toBe(1);
    expect(evaluateExpression("tanh(0)")).toBe(0);
    expect(evaluateExpression("asinh(1)")).toBeCloseTo(Math.asinh(1), 12);
    expect(evaluateExpression("acosh(1)")).toBe(0);
    expect(evaluateExpression("atanh(0)")).toBe(0);
  });
  it("matches the fx-580VN X factorial input limit", () => {
    expect(evaluateExpression("5!")).toBe(120);
    expect(Number.isFinite(evaluateExpression("69!"))).toBe(true);
    expect(() => evaluateExpression("70!")).toThrow("Math ERROR");
  });
  it("enforces the fx-580VN X logarithm, exponential and root domains", () => {
    expect(() => evaluateExpression("ln(1e100)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("exp(230.2585093)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("sqrt(1e100)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("cbrt(1e100)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("1e100")).toThrow("Math ERROR");
  });
  it("evaluates indexed roots and validates their domains", () => {
    expect(evaluateExpression("root(3,8)")).toBe(2);
    expect(evaluateExpression("root(2,9)")).toBe(3);
    expect(evaluateExpression("root(3,-8)")).toBe(-2);
    expect(() => evaluateExpression("root(2,-9)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("root(0,8)")).toThrow("Math ERROR");
  });
  it("rejects division by zero", () => expect(() => evaluateExpression("1/0")).toThrow("Math ERROR"));
  it("evaluates percentage expressions with postfix semantics", () => {
    expect(evaluateExpression("2%")).toBe(0.02);
    expect(evaluateExpression("150*20%")).toBe(30);
    expect(evaluateExpression("660/880%")).toBe(75);
    expect(evaluateExpression("2500+2500*15%")).toBe(2875);
  });
  it("generates Ran# values with three decimal places", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0.6349);
    expect(evaluateExpression("Ran#")).toBe(0.634);
    expect(evaluateExpression("Ran#()")).toBe(0.634);
    expect(evaluateExpression("1000Ran#")).toBe(634);
    random.mockRestore();
  });
  it("generates inclusive integer ranges with RanInt#", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999999);
    expect(evaluateExpression("RanInt#(1,6)")).toBe(6);
    random.mockReturnValue(0);
    expect(evaluateExpression("RanInt#(-3,3)")).toBe(-3);
    random.mockRestore();
  });
  it("validates RanInt# integer bounds and calculator limits", () => {
    expect(() => evaluateExpression("RanInt#(1,1)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("RanInt#(1.5,6)")).toThrow("Math ERROR");
    expect(() => evaluateExpression("RanInt#(0,10000000000)")).toThrow("Math ERROR");
  });
  it("rounds values to ten significant digits with Rnd", () => {
    expect(evaluateExpression("Rnd(10/3)")).toBe(3.333333333);
    expect(evaluateExpression("Rnd(123456789.12345)")).toBe(123456789.1);
    expect(evaluateExpression("Rnd(0.000123456789123)")).toBe(0.0001234567891);
  });
  it("supports Int and Intg in the scientific evaluator", () => {
    expect(evaluateExpression("Int(-7/3)")).toBe(-2);
    expect(evaluateExpression("Intg(-7/3)")).toBe(-3);
  });
  it("formats floating point output", () => expect(formatResult(0.1+0.2)).toBe("0.3"));
});
