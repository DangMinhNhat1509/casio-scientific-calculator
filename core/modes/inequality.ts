import { Rational } from "../numeric/rational";
import { solvePolynomial } from "./equation";
import { type ComplexNumber } from "./complex";

export type InequalityRelation = "<" | "<=" | ">" | ">=";
export type Interval = { lower: Rational | null; upper: Rational | null; lowerInclusive: boolean; upperInclusive: boolean };

function compare(a: Rational, b: Rational): number {
  const difference = a.numerator * b.denominator - b.numerator * a.denominator;
  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
}

export function solveLinearInequality(
  coefficient: Rational,
  constant: Rational,
  relation: InequalityRelation,
): Interval | null {
  if (coefficient.numerator === 0n) {
    const cmp = compare(constant, new Rational(0n));
    const satisfied = relation === "<" ? cmp < 0 : relation === "<=" ? cmp <= 0 :
      relation === ">" ? cmp > 0 : cmp >= 0;
    return satisfied ? { lower: null, upper: null, lowerInclusive: false, upperInclusive: false } : null;
  }
  const boundary = constant.negate().divide(coefficient);
  const lessThan = relation === "<" || relation === "<=";
  const inclusive = relation === "<=" || relation === ">=";
  const solutionIsBelow = coefficient.numerator > 0n ? lessThan : !lessThan;
  return solutionIsBelow
    ? { lower: null, upper: boundary, lowerInclusive: false, upperInclusive: inclusive }
    : { lower: boundary, upper: null, lowerInclusive: inclusive, upperInclusive: false };
}


export type PolynomialInterval = {
  lower: number | null;
  upper: number | null;
  lowerInclusive: boolean;
  upperInclusive: boolean;
};

type RealRoot = { value: number; multiplicity: number };

function matchesPolynomialSign(sign: number, relation: InequalityRelation): boolean {
  return relation === ">" || relation === ">=" ? sign > 0 : sign < 0;
}

function collectRealRoots(roots: ComplexNumber[]): RealRoot[] {
  const realRoots = roots
    .filter(root => Math.abs(root.im) <= 1e-7 * Math.max(1, Math.abs(root.re)))
    .map(root => root.re)
    .filter(Number.isFinite)
    .sort((left, right) => left - right);
  const groups: RealRoot[] = [];
  for (const value of realRoots) {
    const previous = groups[groups.length - 1];
    const tolerance = 1e-7 * Math.max(1, Math.abs(value), Math.abs(previous?.value ?? 0));
    if (previous && Math.abs(value - previous.value) <= tolerance) {
      previous.value = (previous.value * previous.multiplicity + value) / (previous.multiplicity + 1);
      previous.multiplicity++;
    } else {
      groups.push({ value, multiplicity: 1 });
    }
  }
  return groups;
}

function mergePolynomialIntervals(intervals: PolynomialInterval[]): PolynomialInterval[] {
  const sorted = [...intervals].sort((left, right) => {
    const leftLower = left.lower ?? Number.NEGATIVE_INFINITY;
    const rightLower = right.lower ?? Number.NEGATIVE_INFINITY;
    if (leftLower !== rightLower) return leftLower - rightLower;
    const leftUpper = left.upper ?? Number.POSITIVE_INFINITY;
    const rightUpper = right.upper ?? Number.POSITIVE_INFINITY;
    return leftUpper - rightUpper;
  });
  const merged: PolynomialInterval[] = [];
  for (const interval of sorted) {
    const previous = merged[merged.length - 1];
    if (!previous || previous.upper === null || interval.lower === null) {
      merged.push({ ...interval });
      continue;
    }
    const tolerance = 1e-7 * Math.max(1, Math.abs(previous.upper), Math.abs(interval.lower));
    const touches = Math.abs(previous.upper - interval.lower) <= tolerance;
    if (touches && (previous.upperInclusive || interval.lowerInclusive)) {
      previous.upper = interval.upper;
      previous.upperInclusive = interval.upperInclusive;
    } else {
      merged.push({ ...interval });
    }
  }
  return merged;
}

/**
 * Solves P(x) relation 0 for real polynomial coefficients in descending order.
 * Supports degree 2–4 and automatically reduces zero leading coefficients.
 * Root boundaries use floating-point approximations from the polynomial solver.
 */
export function solvePolynomialInequality(
  sourceCoefficients: number[],
  relation: InequalityRelation,
): PolynomialInterval[] {
  if (sourceCoefficients.length < 3 || sourceCoefficients.length > 5 ||
    sourceCoefficients.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
  const firstNonZero = sourceCoefficients.findIndex(value => value !== 0);
  if (firstNonZero < 0) {
    return relation === "<=" || relation === ">="
      ? [{ lower: null, upper: null, lowerInclusive: false, upperInclusive: false }]
      : [];
  }
  const coefficients = sourceCoefficients.slice(firstNonZero);
  const scale = Math.max(...coefficients.map(Math.abs));
  const normalized = coefficients.map(value => value / scale);
  const degree = normalized.length - 1;
  const inclusive = relation === "<=" || relation === ">=";
  if (degree === 0) {
    return matchesPolynomialSign(Math.sign(normalized[0]), relation)
      ? [{ lower: null, upper: null, lowerInclusive: false, upperInclusive: false }]
      : [];
  }

  const roots = collectRealRoots(solvePolynomial(normalized));
  if (!roots.length) {
    return matchesPolynomialSign(Math.sign(normalized[0]) * (degree % 2 === 0 ? 1 : -1), relation)
      ? [{ lower: null, upper: null, lowerInclusive: false, upperInclusive: false }]
      : [];
  }

  const signs = new Array<number>(roots.length + 1);
  signs[roots.length] = Math.sign(normalized[0]);
  for (let index = roots.length - 1; index >= 0; index--) {
    signs[index] = roots[index].multiplicity % 2 === 1 ? -signs[index + 1] : signs[index + 1];
  }

  const intervals: PolynomialInterval[] = [];
  for (let index = 0; index <= roots.length; index++) {
    if (!matchesPolynomialSign(signs[index], relation)) continue;
    intervals.push({
      lower: index === 0 ? null : roots[index - 1].value,
      upper: index === roots.length ? null : roots[index].value,
      lowerInclusive: false,
      upperInclusive: false,
    });
  }
  if (inclusive) {
    for (const root of roots) {
      intervals.push({
        lower: root.value,
        upper: root.value,
        lowerInclusive: true,
        upperInclusive: true,
      });
    }
  }
  return mergePolynomialIntervals(intervals);
}
