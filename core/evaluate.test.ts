import { describe, expect, it } from "vitest";
import { evaluateExpression, formatResult } from "./evaluate";

describe("fx-580VN X calculation foundation", () => {
  it("respects multiplication precedence", () => expect(evaluateExpression("2+3*4")).toBe(14));
  it("respects parentheses", () => expect(evaluateExpression("(2+3)*4")).toBe(20));
  it("handles unary minus before exponentiation", () => expect(evaluateExpression("-2^2")).toBe(-4));
  it("handles a negative base in parentheses", () => expect(evaluateExpression("(-2)^2")).toBe(4));
  it("uses right-associative exponentiation", () => expect(evaluateExpression("2^3^2")).toBe(512));
  it("supports implicit multiplication", () => expect(evaluateExpression("2(3+4)")).toBe(14));
  it("supports named constants", () => expect(evaluateExpression("2pi", "RAD")).toBeCloseTo(2*Math.PI));
  it("evaluates trig in degrees", () => expect(evaluateExpression("sin(30)", "DEG")).toBeCloseTo(0.5));
  it("evaluates trig in radians", () => expect(evaluateExpression("sin(pi/6)", "RAD")).toBeCloseTo(0.5));
  it("evaluates factorial", () => expect(evaluateExpression("5!")).toBe(120));
  it("rejects division by zero", () => expect(() => evaluateExpression("1/0")).toThrow("Math ERROR"));
  it("formats floating point output", () => expect(formatResult(0.1+0.2)).toBe("0.3"));
});
