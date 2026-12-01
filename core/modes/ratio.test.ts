import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import { solveProportion } from "./ratio";

describe("fx-580VN X ratio engine", () => {
  it("solves a:b = c:d for each missing term", () => {
    const q = (n: number) => new Rational(BigInt(n));
    expect(solveProportion(q(2), q(3), q(4), "d").toFractionString()).toBe("6");
    expect(solveProportion(q(2), q(3), q(4), "a").toFractionString()).toBe("3/2");
    expect(solveProportion(q(2), q(3), q(4), "b").toFractionString()).toBe("8/3");
    expect(solveProportion(q(2), q(3), q(4), "c").toFractionString()).toBe("8/3");
  });
  it("rejects zero denominators for every missing position", () => {
    const q = (n: number) => new Rational(BigInt(n));
    expect(() => solveProportion(q(2), q(3), q(0), "a")).toThrow("Math ERROR");
    expect(() => solveProportion(q(2), q(0), q(4), "b")).toThrow("Math ERROR");
    expect(() => solveProportion(q(2), q(0), q(4), "c")).toThrow("Math ERROR");
    expect(() => solveProportion(q(0), q(3), q(4), "d")).toThrow("Math ERROR");
  });
  it("rejects division by zero cases", () => {
    expect(() => solveProportion(new Rational(0n), new Rational(2n), new Rational(3n), "d")).toThrow("Math ERROR");
  });
});
