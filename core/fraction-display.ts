import { formatResult } from "./evaluate";
import { Rational } from "./numeric/rational";

function rationalFromDecimal(source: string): Rational | null {
  const match = source.trim().match(/^([+-]?)(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
  if (!match) return null;
  const sign = match[1] === "-" ? -1n : 1n;
  const whole = match[2];
  const fraction = match[3] ?? "";
  const exponent = Number(match[4] ?? 0);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100) return null;
  const digits = BigInt((whole || "0") + fraction) * sign;
  const scale = fraction.length - exponent;
  return scale >= 0
    ? new Rational(digits, 10n ** BigInt(scale))
    : new Rational(digits * 10n ** BigInt(-scale));
}

/** Toggles simple numeric results between decimal and a compact exact fraction. */
export function toggleFractionDecimal(value: string): string {
  const source = value.trim();
  const fraction = source.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fraction) {
    const numerator = BigInt(fraction[1]);
    const denominator = BigInt(fraction[2]);
    if (denominator === 0n) return value;
    return formatResult(Number(numerator) / Number(denominator));
  }
  const rational = rationalFromDecimal(source);
  if (!rational || rational.denominator === 1n || rational.denominator > 10_000n) return value;
  return rational.toFractionString();
}
