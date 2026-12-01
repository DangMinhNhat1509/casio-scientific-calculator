import { type AngleUnit, evaluateExpression, formatResult } from "../evaluate";
import { calculateExpression } from "../evaluator/calculate";
import { Rational } from "../numeric/rational";

export type CalculusOperation = "differentiate" | "integrate" | "summation" | "product";

function evaluateAt(expression: string, x: number, angleUnit: AngleUnit): number {
  return evaluateExpression(expression, angleUnit, { x });
}

export function differentiate(
  expression: string,
  at: number,
  angleUnit: AngleUnit = "DEG",
): number {
  if (!expression.trim() || !Number.isFinite(at)) throw new RangeError("Data ERROR");
  const h = 1e-4 * Math.max(1, Math.abs(at));
  const fm2 = evaluateAt(expression, at - 2 * h, angleUnit);
  const fm1 = evaluateAt(expression, at - h, angleUnit);
  const fp1 = evaluateAt(expression, at + h, angleUnit);
  const fp2 = evaluateAt(expression, at + 2 * h, angleUnit);
  const result = (fm2 - 8 * fm1 + 8 * fp1 - fp2) / (12 * h);
  if (!Number.isFinite(result)) throw new RangeError("Math ERROR");
  return result;
}

const KRONROD_NODES = [
  0.9914553711208126, 0.9491079123427585, 0.8648644233597691,
  0.7415311855993945, 0.5860872354676911, 0.4058451513773972,
  0.2077849550078985, 0,
];
const KRONROD_WEIGHTS = [
  0.02293532201052922, 0.06309209262997855, 0.1047900103222502,
  0.1406532597155259, 0.1690047266392679, 0.1903505780647854,
  0.2044329400752989, 0.2094821410847278,
];
const GAUSS_WEIGHTS = [
  0.1294849661688697, 0.2797053914892767,
  0.3818300505051189, 0.4179591836734694,
];

type QuadratureResult = { value: number; error: number };
type IntegrationContext = { evaluations: number };

function gaussKronrod15(
  fn: (x: number) => number,
  lower: number,
  upper: number,
  context: IntegrationContext,
): QuadratureResult {
  const center = (lower + upper) / 2;
  const half = (upper - lower) / 2;
  const centerValue = fn(center);
  context.evaluations++;
  let kronrod = KRONROD_WEIGHTS[7] * centerValue;
  let gauss = GAUSS_WEIGHTS[3] * centerValue;
  for (let index = 0; index < 7; index++) {
    const offset = half * KRONROD_NODES[index];
    const left = fn(center - offset);
    const right = fn(center + offset);
    context.evaluations += 2;
    const pair = left + right;
    kronrod += KRONROD_WEIGHTS[index] * pair;
    if (index === 1) gauss += GAUSS_WEIGHTS[0] * pair;
    else if (index === 3) gauss += GAUSS_WEIGHTS[1] * pair;
    else if (index === 5) gauss += GAUSS_WEIGHTS[2] * pair;
  }
  const value = kronrod * half;
  return { value, error: Math.abs((kronrod - gauss) * half) };
}

export function integrate(
  expression: string,
  lower: number,
  upper: number,
  angleUnit: AngleUnit = "RAD",
  tolerance = 1e-5,
): number {
  if (!expression.trim() || !Number.isFinite(lower) || !Number.isFinite(upper) ||
    !Number.isFinite(tolerance) || tolerance < 1e-14) {
    throw new RangeError("Data ERROR");
  }
  if (lower === upper) return 0;
  const direction = lower < upper ? 1 : -1;
  const start = Math.min(lower, upper);
  const end = Math.max(lower, upper);
  const context: IntegrationContext = { evaluations: 0 };
  const fn = (x: number) => evaluateAt(expression, x, angleUnit);

  function adaptive(a: number, b: number, tol: number, depth: number): number {
    const estimate = gaussKronrod15(fn, a, b, context);
    if (context.evaluations > 100_000) throw new RangeError("Time Out");
    if (estimate.error <= tol) return estimate.value;
    if (depth >= 18) throw new RangeError("Time Out");
    const middle = a + (b - a) / 2;
    return adaptive(a, middle, tol / 2, depth + 1) +
      adaptive(middle, b, tol / 2, depth + 1);
  }
  const result = direction * adaptive(start, end, tolerance, 0);
  if (!Number.isFinite(result)) throw new RangeError("Math ERROR");
  return result;
}

function rationalFromOutput(output: string): Rational {
  const parts = output.split("/");
  if (parts.length === 2) return new Rational(BigInt(parts[0]), BigInt(parts[1]));
  const [mantissa, exponentText] = output.toLowerCase().split("e");
  const exponent = exponentText ? Number(exponentText) : 0;
  const negative = mantissa.startsWith("-");
  const unsigned = negative ? mantissa.slice(1) : mantissa;
  const [whole, fraction = ""] = unsigned.split(".");
  const digits = BigInt((whole || "0") + fraction) * (negative ? -1n : 1n);
  const scale = fraction.length - exponent;
  return scale >= 0
    ? new Rational(digits, 10n ** BigInt(scale))
    : new Rational(digits * 10n ** BigInt(-scale));
}

function validateIntegerRange(start: number, end: number, maximumCount: number, minimum: number): number {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
    start < minimum || end < start || end >= 1e10 || end - start + 1 > maximumCount) {
    throw new RangeError("Data ERROR");
  }
  return end - start + 1;
}

export function summation(
  expression: string,
  start: number,
  end: number,
  angleUnit: AngleUnit = "DEG",
): string {
  if (!expression.trim()) throw new RangeError("Data ERROR");
  validateIntegerRange(start, end, 10_000, -9_999_999_999);
  let total = new Rational(0n);
  for (let value = start; value <= end; value++) {
    const output = calculateExpression(expression, angleUnit, { x: new Rational(BigInt(value)) });
    total = total.add(rationalFromOutput(output));
  }
  return total.toFractionString();
}

export function product(
  expression: string,
  start: number,
  end: number,
  angleUnit: AngleUnit = "DEG",
): string {
  if (!expression.trim()) throw new RangeError("Data ERROR");
  validateIntegerRange(start, end, 1_000, 0);
  let total = new Rational(1n);
  for (let value = start; value <= end; value++) {
    const output = calculateExpression(expression, angleUnit, { x: new Rational(BigInt(value)) });
    total = total.multiply(rationalFromOutput(output));
  }
  return total.toFractionString();
}

export function formatCalculusResult(value: number): string {
  return formatResult(value);
}
