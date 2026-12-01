import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { divideWithRemainder } from "./remainder";

describe("fx-580VN X ÷R remainder division", () => {
  it("returns quotient and remainder for positive integers", () => {
    const result = divideWithRemainder(new Rational(5n), new Rational(2n));
    expect(result.hasRemainder).toBe(true);
    if (result.hasRemainder) {
      expect(result.quotient.toFractionString()).toBe("2");
      expect(result.remainder.toFractionString()).toBe("1");
    }
  });

  it("supports positive fractional remainders", () => {
    const result = divideWithRemainder(new Rational(11n, 2n), new Rational(2n));
    expect(result.hasRemainder).toBe(true);
    if (result.hasRemainder) {
      expect(result.quotient.toFractionString()).toBe("2");
      expect(result.remainder.toFractionString()).toBe("3/2");
    }
    const fractionalDivisor = divideWithRemainder(new Rational(5n), new Rational(2n, 3n));
    expect(fractionalDivisor.hasRemainder).toBe(true);
    if (fractionalDivisor.hasRemainder) {
      expect(fractionalDivisor.quotient.toFractionString()).toBe("7");
      expect(fractionalDivisor.remainder.toFractionString()).toBe("1/3");
    }
  });

  it("falls back to ordinary division when remainder conditions are not met", () => {
    expect(divideWithRemainder(new Rational(10n), new Rational(5n))).toEqual({
      hasRemainder: false, result: new Rational(2n),
    });
    expect(divideWithRemainder(new Rational(2n), new Rational(5n))).toEqual({
      hasRemainder: false, result: new Rational(2n, 5n),
    });
    expect(divideWithRemainder(new Rational(-5n), new Rational(2n))).toEqual({
      hasRemainder: false, result: new Rational(-5n, 2n),
    });
    expect(divideWithRemainder(new Rational(20_000_000_000n), new Rational(17n)).hasRemainder).toBe(false);
    expect(divideWithRemainder(new Rational(1n), new Rational(1n, 10_000_000_000n)).hasRemainder).toBe(false);
  });

  it("rejects division by zero", () => {
    expect(() => divideWithRemainder(new Rational(5n), new Rational(0n))).toThrow("Math ERROR");
  });
});
