import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { solveLinearInequality, solvePolynomialInequality } from "./inequality";

describe("fx-580VN X linear inequality engine", () => {
  it("solves inequalities with positive and negative coefficients", () => {
    const positive = solveLinearInequality(new Rational(2n), new Rational(-6n), "<");
    expect(positive?.upper?.toFractionString()).toBe("3");
    const negative = solveLinearInequality(new Rational(-2n), new Rational(6n), ">=");
    expect(negative?.upper?.toFractionString()).toBe("3");
    expect(negative?.upperInclusive).toBe(true);
  });
  it("reverses the boundary direction for negative coefficients and preserves strictness", () => {
    const greater = solveLinearInequality(new Rational(-2n), new Rational(6n), "<=");
    expect(greater?.lower?.toFractionString()).toBe("3");
    expect(greater?.lowerInclusive).toBe(true);
    const strict = solveLinearInequality(new Rational(3n), new Rational(-1n), ">");
    expect(strict?.lower?.toFractionString()).toBe("1/3");
    expect(strict?.lowerInclusive).toBe(false);
  });
  it("handles constant inequalities", () => {
    expect(solveLinearInequality(new Rational(0n), new Rational(-1n), "<")).not.toBeNull();
    expect(solveLinearInequality(new Rational(0n), new Rational(1n), "<")).toBeNull();
  });
});


describe("fx-580VN X polynomial inequality engine", () => {
  it("solves quadratic inequalities with strict and inclusive endpoints", () => {
    const strict = solvePolynomialInequality([1, 2, -3], "<");
    expect(strict).toHaveLength(1);
    expect(strict[0]).toMatchObject({ lowerInclusive: false, upperInclusive: false });
    expect(strict[0].lower).toBeCloseTo(-3, 8);
    expect(strict[0].upper).toBeCloseTo(1, 8);
    const inclusive = solvePolynomialInequality([1, 2, -3], "<=");
    expect(inclusive).toHaveLength(1);
    expect(inclusive[0]).toMatchObject({ lowerInclusive: true, upperInclusive: true });
  });

  it("returns empty, all-real and isolated-point solutions for repeated roots", () => {
    expect(solvePolynomialInequality([1, 0, 0], "<")).toEqual([]);
    expect(solvePolynomialInequality([1, 0, 0], ">")).toEqual([
      { lower: null, upper: 0, lowerInclusive: false, upperInclusive: false },
      { lower: 0, upper: null, lowerInclusive: false, upperInclusive: false },
    ]);
    expect(solvePolynomialInequality([1, 0, 0], "<=")).toEqual([
      { lower: 0, upper: 0, lowerInclusive: true, upperInclusive: true },
    ]);
    expect(solvePolynomialInequality([1, 0, 0, 0, 1], ">")).toEqual([
      { lower: null, upper: null, lowerInclusive: false, upperInclusive: false },
    ]);
  });

  it("handles cubic roots and even-multiplicity roots", () => {
    const positive = solvePolynomialInequality([1, -6, 11, -6], ">");
    expect(positive).toHaveLength(2);
    expect(positive[0].lower).toBeCloseTo(1, 7);
    expect(positive[0].upper).toBeCloseTo(2, 7);
    expect(positive[1].lower).toBeCloseTo(3, 7);
    expect(positive[1].upper).toBeNull();

    const repeated = solvePolynomialInequality([2, -3, 0, 0], ">=");
    expect(repeated).toHaveLength(2);
    expect(repeated[0]).toEqual({ lower: 0, upper: 0, lowerInclusive: true, upperInclusive: true });
    expect(repeated[1].lower).toBeCloseTo(1.5, 7);
    expect(repeated[1].upper).toBeNull();
    expect(repeated[1].lowerInclusive).toBe(true);
  });

  it("solves quartic inequalities and merges included boundary points", () => {
    const result = solvePolynomialInequality([1, 0, -5, 0, 4], "<=");
    expect(result).toHaveLength(2);
    expect(result[0].lower).toBeCloseTo(-2, 7);
    expect(result[0].upper).toBeCloseTo(-1, 7);
    expect(result[0]).toMatchObject({ lowerInclusive: true, upperInclusive: true });
    expect(result[1].lower).toBeCloseTo(1, 7);
    expect(result[1].upper).toBeCloseTo(2, 7);
    expect(result[1]).toMatchObject({ lowerInclusive: true, upperInclusive: true });
  });

  it("reduces zero leading coefficients and handles constant polynomials", () => {
    expect(solvePolynomialInequality([0, 1, 0], ">=")).toEqual([
      { lower: null, upper: null, lowerInclusive: false, upperInclusive: false },
    ]);
    expect(solvePolynomialInequality([0, 0, 1, 0], "<=")).toEqual([
      { lower: null, upper: 0, lowerInclusive: false, upperInclusive: true },
    ]);
    expect(solvePolynomialInequality([0, 0, 0, -2], "<")).toEqual([
      { lower: null, upper: null, lowerInclusive: false, upperInclusive: false },
    ]);
    expect(solvePolynomialInequality([0, 0, 0, 2], "<")).toEqual([]);
  });

  it("rejects malformed coefficient vectors", () => {
    expect(() => solvePolynomialInequality([1, 2], "<")).toThrow("Data ERROR");
    expect(() => solvePolynomialInequality([1, 2, Number.NaN], "<")).toThrow("Data ERROR");
  });
});
