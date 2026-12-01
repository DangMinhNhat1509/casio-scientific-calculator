import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { solveFunction, solveLinearSystem, solvePolynomial, solveQuadratic } from "./equation";

describe("fx-580VN X equation engine", () => {
  it("solves exact simultaneous linear equations", () => {
    const result = solveLinearSystem(
      [[new Rational(2n), new Rational(1n)], [new Rational(1n), new Rational(-1n)]],
      [new Rational(5n), new Rational(1n)],
    );
    expect(result.map(value => value.toFractionString())).toEqual(["2", "1"]);
  });
  it("solves quadratic equations with real roots", () => {
    const roots = solveQuadratic(1, -5, 6);
    expect(roots.map(root => root.re)).toEqual([2, 3]);
    expect(roots.every(root => root.im === 0)).toBe(true);
    expect(solveQuadratic(1, -2, 1).map(root => root.re)).toEqual([1, 1]);
  });
  it("solves 3- and 4-unknown systems exactly", () => {
    const three = solveLinearSystem(
      [[new Rational(1n),new Rational(0n),new Rational(0n)],[new Rational(0n),new Rational(1n),new Rational(0n)],[new Rational(0n),new Rational(0n),new Rational(1n)]],
      [new Rational(1n),new Rational(2n),new Rational(3n)],
    );
    expect(three.map(value => value.toFractionString())).toEqual(["1","2","3"]);
    const four = solveLinearSystem(
      [[new Rational(1n),new Rational(0n),new Rational(0n),new Rational(0n)],[new Rational(0n),new Rational(1n),new Rational(0n),new Rational(0n)],[new Rational(0n),new Rational(0n),new Rational(1n),new Rational(0n)],[new Rational(0n),new Rational(0n),new Rational(0n),new Rational(1n)]],
      [new Rational(1n),new Rational(2n),new Rational(3n),new Rational(4n)],
    );
    expect(four.map(value => value.toFractionString())).toEqual(["1","2","3","4"]);
  });
  it("solves cubic and quartic polynomials with real and complex roots", () => {
    solvePolynomial([1, -6, 11, -6]).forEach((root, index) => expect(root.re).toBeCloseTo([1, 2, 3][index], 7));
    solvePolynomial([1, 0, -5, 0, 4]).forEach((root, index) => expect(root.re).toBeCloseTo([-2, -1, 1, 2][index], 7));
    const complexRoots = solvePolynomial([1, 0, 0, 1]);
    expect(complexRoots).toHaveLength(3);
    expect(complexRoots.filter(root => root.im !== 0)).toHaveLength(2);
  });
  it("handles repeated cubic and quartic roots", () => {
    solvePolynomial([1, -3, 3, -1]).forEach(root => expect(root.re).toBeCloseTo(1, 6));
    solvePolynomial([1, -4, 6, -4, 1]).forEach(root => expect(root.re).toBeCloseTo(1, 5));
  });
  it("solves function roots from an initial guess in DEG and RAD", () => {
    expect(solveFunction("x^2-2", 1.5).root).toBeCloseTo(Math.sqrt(2), 9);
    expect(solveFunction("sin(x)", 3, "DEG").root).toBeCloseTo(0, 8);
    expect(solveFunction("x-0.0000001", 0).root).toBeCloseTo(1e-7, 10);
  });
  it("reports failure when a real function root cannot be reached", () => {
    expect(() => solveFunction("x^2+1", 0)).toThrow("Math ERROR");
  });
  it("returns complex roots for negative discriminants", () => {
    const roots = solveQuadratic(1, 0, 1);
    expect(roots[0].re).toBeCloseTo(0);
    expect(Math.abs(roots[0].im)).toBeCloseTo(1);
  });
  it("handles linear equations and singular systems", () => {
    expect(solveQuadratic(0, 2, -8)[0].re).toBe(4);
    solvePolynomial([0, 1, -5, 6]).forEach((root, index) => expect(root.re).toBeCloseTo([2, 3][index], 7));
    expect(() => solvePolynomial([0, 0, 0])).toThrow("Math ERROR");
    expect(() => solveLinearSystem(
      [[new Rational(1n), new Rational(1n)], [new Rational(2n), new Rational(2n)]],
      [new Rational(1n), new Rational(2n)],
    )).toThrow("Math ERROR");
  });
});
