import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { solveLinearInequality } from "./inequality";

describe("fx-580VN X linear inequality engine", () => {
  it("solves inequalities with positive and negative coefficients", () => {
    const positive = solveLinearInequality(new Rational(2n), new Rational(-6n), "<");
    expect(positive?.upper?.toFractionString()).toBe("3");
    const negative = solveLinearInequality(new Rational(-2n), new Rational(6n), ">=");
    expect(negative?.upper?.toFractionString()).toBe("3");
    expect(negative?.upperInclusive).toBe(true);
  });
  it("handles constant inequalities", () => {
    expect(solveLinearInequality(new Rational(0n), new Rational(-1n), "<")).not.toBeNull();
    expect(solveLinearInequality(new Rational(0n), new Rational(1n), "<")).toBeNull();
  });
});
