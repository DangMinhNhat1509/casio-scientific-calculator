import { describe, expect, it } from "vitest";
import { primeFactorization } from "./prime-factorization";

describe("fx-580VN X prime factorization", () => {
  it("factors ordinary positive integers with grouped exponents", () => {
    expect(primeFactorization(1014n)).toBe("2 × 3 × 13²");
    expect(primeFactorization(360n)).toBe("2³ × 3² × 5");
    expect(primeFactorization(1n)).toBe("1");
  });

  it("keeps large residual factors in parentheses per calculator limits", () => {
    expect(primeFactorization(4_104_676n)).toBe("2² × (1026169)");
    expect(primeFactorization(999_999_937n)).toBe("(999999937)");
    expect(primeFactorization(1_018_081n)).toBe("(1018081)");
  });

  it("factors values at the ten-digit input limit", () => {
    expect(primeFactorization(9_999_999_999n)).toBe("3² × 7 × 11 × 13 × 37 × 101 × 9901");
  });

  it("rejects zero, negative, and values above ten digits", () => {
    expect(() => primeFactorization(0n)).toThrow("Math ERROR");
    expect(() => primeFactorization(-1014n)).toThrow("Math ERROR");
    expect(() => primeFactorization(10_000_000_000n)).toThrow("Math ERROR");
  });
});
