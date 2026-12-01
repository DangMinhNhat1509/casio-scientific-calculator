import { Rational } from "../numeric/rational";

export type RemainderDivisionResult =
  | { hasRemainder: true; quotient: Rational; remainder: Rational }
  | { hasRemainder: false; result: Rational };

const LIMIT = 10_000_000_000n;

function withinCalculatorRange(value: Rational): boolean {
  return value.numerator < LIMIT * value.denominator;
}

/**
 * Models the fx-580VN X ÷R behavior. Remainder mode is used only for positive
 * operands in range when both the integer quotient and remainder are positive.
 * Other cases fall back to ordinary exact division.
 */
export function divideWithRemainder(
  dividend: Rational,
  divisor: Rational,
): RemainderDivisionResult {
  if (divisor.numerator === 0n) throw new RangeError("Math ERROR");
  if (dividend.numerator <= 0n || divisor.numerator <= 0n ||
    !withinCalculatorRange(dividend) || !withinCalculatorRange(divisor)) {
    return { hasRemainder: false, result: dividend.divide(divisor) };
  }
  const quotientValue = dividend.numerator * divisor.denominator /
    (dividend.denominator * divisor.numerator);
  if (quotientValue <= 0n || quotientValue >= LIMIT) return { hasRemainder: false, result: dividend.divide(divisor) };
  const quotient = new Rational(quotientValue);
  const remainder = dividend.subtract(divisor.multiply(quotient));
  if (remainder.numerator <= 0n) return { hasRemainder: false, result: dividend.divide(divisor) };
  return { hasRemainder: true, quotient, remainder };
}
