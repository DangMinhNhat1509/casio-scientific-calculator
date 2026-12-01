import { calculateExpression } from "../evaluator/calculate";
import { parseMemoryValue } from "../memory";
import { AngleUnit } from "../evaluate";

export type ComparisonOperator = "=" | "≠" | "<" | ">" | "≤" | "≥";

function compare(left: string, right: string): number {
  const a = parseMemoryValue(left);
  const b = parseMemoryValue(right);
  const difference = a.numerator * b.denominator - b.numerator * a.denominator;
  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
}

export function verifyComparison(
  leftExpression: string,
  operator: ComparisonOperator,
  rightExpression: string,
  angle: AngleUnit = "DEG",
): boolean {
  const left = calculateExpression(leftExpression, angle);
  const right = calculateExpression(rightExpression, angle);
  const result = compare(left, right);
  switch (operator) {
    case "=": return result === 0;
    case "≠": return result !== 0;
    case "<": return result < 0;
    case ">": return result > 0;
    case "≤": return result <= 0;
    case "≥": return result >= 0;
  }
}

export function parseAndVerify(source: string, angle: AngleUnit = "DEG"): boolean {
  const match = source.match(/^(.+?)(<=|>=|≠|=|<|>)(.+)$/);
  if (!match) throw new SyntaxError("Syntax ERROR");
  const operator = match[2] === "<=" ? "≤" : match[2] === ">=" ? "≥" : match[2] as ComparisonOperator;
  return verifyComparison(match[1], operator, match[3], angle);
}
