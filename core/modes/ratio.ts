import { Rational } from "../numeric/rational";

export function solveProportion(
  a: Rational,
  b: Rational,
  c: Rational,
  missing: "a" | "b" | "c" | "d",
): Rational {
  if (missing === "a") {
    if (c.numerator === 0n) throw new RangeError("Math ERROR");
    return a.multiply(b).divide(c);
  }
  if (missing === "b") {
    if (b.numerator === 0n) throw new RangeError("Math ERROR");
    return a.multiply(c).divide(b);
  }
  if (missing === "c") {
    if (b.numerator === 0n) throw new RangeError("Math ERROR");
    return a.multiply(c).divide(b);
  }
  if (a.numerator === 0n) throw new RangeError("Math ERROR");
  return b.multiply(c).divide(a);
}
