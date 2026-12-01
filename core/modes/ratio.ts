import { Rational } from "../numeric/rational";

export function solveProportion(
  a: Rational,
  b: Rational,
  c: Rational,
  missing: "a" | "b" | "c" | "d",
): Rational {
  if (missing === "a") {
    if (b.numerator === 0n) throw new RangeError("Math ERROR");
    return c.multiply(b).divide(new Rational(1n));
  }
  if (missing === "b") {
    if (c.numerator === 0n) throw new RangeError("Math ERROR");
    return a.multiply(new Rational(1n)).divide(c);
  }
  if (missing === "c") {
    if (a.numerator === 0n) throw new RangeError("Math ERROR");
    return a.multiply(b).divide(new Rational(1n));
  }
  if (a.numerator === 0n) throw new RangeError("Math ERROR");
  return b.multiply(c).divide(a);
}
