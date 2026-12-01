import { Rational } from "../numeric/rational";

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
