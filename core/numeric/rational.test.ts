import { describe, expect, it } from "vitest";
import { Rational } from "./rational";

describe("Rational exact arithmetic", () => {
  it("normalizes signs and common factors", () => {
    expect(new Rational(6n, -8n).toFractionString()).toBe("-3/4");
  });
  it("adds and subtracts exactly", () => {
    expect(new Rational(1n, 3n).add(new Rational(1n, 6n)).toFractionString()).toBe("1/2");
    expect(new Rational(1n, 2n).subtract(new Rational(1n, 3n)).toFractionString()).toBe("1/6");
  });
  it("multiplies and divides exactly", () => {
    expect(new Rational(2n, 3n).multiply(new Rational(9n, 4n)).toFractionString()).toBe("3/2");
    expect(new Rational(2n, 3n).divide(new Rational(4n, 5n)).toFractionString()).toBe("5/6");
  });
  it("parses decimal and scientific notation without binary rounding", () => {
    expect(Rational.fromDecimal("0.1").add(Rational.fromDecimal("0.2")).toFractionString()).toBe("3/10");
    expect(Rational.fromDecimal("1.25e-2").toFractionString()).toBe("1/80");
  });
  it("supports integer powers, including negative powers", () => {
    expect(new Rational(2n, 3n).pow(3).toFractionString()).toBe("8/27");
    expect(new Rational(2n, 3n).pow(-2).toFractionString()).toBe("9/4");
  });
  it("prints finite decimals exactly", () => {
    expect(new Rational(1n, 8n).toFiniteDecimalString()).toBe("0.125");
    expect(new Rational(3n, 2n).toFiniteDecimalString()).toBe("1.5");
  });
  it("rejects division by zero and repeating decimal conversion", () => {
    expect(() => new Rational(1n, 0n)).toThrow("Division by zero");
    expect(() => new Rational(1n, 3n).toFiniteDecimalString()).toThrow("no finite decimal");
  });
});
