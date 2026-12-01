const MAX_INPUT = 9_999_999_999n;
const MAX_FACTORED_REMAINDER = 1_018_080n;
const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
};

function formatPower(prime: bigint, exponent: number): string {
  const suffix = exponent === 1 ? "" : String(exponent).split("").map(digit => SUPERSCRIPT[digit]).join("");
  return `${prime}${suffix}`;
}

/**
 * fx-580VN X FACT display behavior: positive integers up to 10 digits.
 * Residual factors at or above 1,018,081 are kept in parentheses.
 */
export function primeFactorization(value: bigint): string {
  if (value < 1n || value > MAX_INPUT) throw new RangeError("Math ERROR");
  if (value === 1n) return "1";

  let remaining = value;
  const factors: Array<{ prime: bigint; exponent: number }> = [];
  for (let divisor = 2n; divisor * divisor <= remaining && divisor <= 1000n; divisor = divisor === 2n ? 3n : divisor + 2n) {
    if (remaining % divisor !== 0n) continue;
    let exponent = 0;
    while (remaining % divisor === 0n) {
      remaining /= divisor;
      exponent++;
    }
    factors.push({ prime: divisor, exponent });
  }

  if (remaining >= 1_018_081n) {
    return [...factors.map(item => formatPower(item.prime, item.exponent)), `(${remaining})`].join(" × ");
  }

  for (let divisor = 1001n; divisor * divisor <= remaining; divisor += 2n) {
    if (remaining % divisor !== 0n) continue;
    let exponent = 0;
    while (remaining % divisor === 0n) {
      remaining /= divisor;
      exponent++;
    }
    factors.push({ prime: divisor, exponent });
  }
  if (remaining > 1n) factors.push({ prime: remaining, exponent: 1 });
  return factors.map(item => formatPower(item.prime, item.exponent)).join(" × ");
}
