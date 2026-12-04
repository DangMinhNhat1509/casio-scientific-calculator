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


/** Toggles an improper fraction to mixed form and back without floating-point conversion. */
export function toggleMixedImproper(value: string): string {
  const source = value.trim();
  const mixed = source.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const sign = mixed[1] === "-" ? -1n : 1n;
    const whole = BigInt(mixed[2]);
    const numerator = BigInt(mixed[3]);
    const denominator = BigInt(mixed[4]);
    if (denominator === 0n) return value;
    const improper = (whole * denominator + numerator) * sign;
    return new Rational(improper, denominator).toFractionString();
  }
  const fraction = source.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (!fraction) return value;
  const numerator = BigInt(fraction[1]);
  const denominator = BigInt(fraction[2]);
  if (denominator <= 0n || numerator === 0n || (numerator > -denominator && numerator < denominator)) return value;
  const whole = numerator / denominator;
  const remainder = numerator % denominator;
  if (remainder === 0n) return whole.toString();
  return (whole < 0n ? "-" : "") + (whole < 0n ? -whole : whole).toString() + " " +
    (remainder < 0n ? -remainder : remainder).toString() + "/" + denominator.toString();
}
