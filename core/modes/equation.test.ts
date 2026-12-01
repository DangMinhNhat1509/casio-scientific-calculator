import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { solveLinearSystem, solveQuadratic } from "./equation";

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
  it("returns complex roots for negative discriminants", () => {
    const roots = solveQuadratic(1, 0, 1);
    expect(roots[0].re).toBeCloseTo(0);
    expect(Math.abs(roots[0].im)).toBeCloseTo(1);
  });
  it("handles linear equations and singular systems", () => {
    expect(solveQuadratic(0, 2, -8)[0].re).toBe(4);
    expect(() => solveLinearSystem(
      [[new Rational(1n), new Rational(1n)], [new Rational(2n), new Rational(2n)]],
      [new Rational(1n), new Rational(2n)],
    )).toThrow("Math ERROR");
  });
});
