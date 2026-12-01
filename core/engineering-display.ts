import { formatResult } from "./evaluate";

function numericValue(value: string): number | null {
  const fraction = value.trim().match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (denominator === 0) return null;
    const result = Number(fraction[1]) / denominator;
    return Number.isFinite(result) ? result : null;
  }
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

/** Formats a result using an exponent divisible by three. */
export function formatEngineeringNotation(value: string): string {
  const number = numericValue(value);
  if (number === null || number === 0) return value;
  const exponent = Math.floor(Math.log10(Math.abs(number)) / 3) * 3;
  if (exponent === 0) return formatResult(number);
  const mantissa = number / 10 ** exponent;
  return `${formatResult(mantissa)}×10^${exponent}`;
}
