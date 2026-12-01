import { calculateExpression } from "../evaluator/calculate";
import type { AngleUnit } from "../evaluate";
import { Rational } from "../numeric/rational";

export type TableRow = { x: number; f: string; g?: string };

export function generateTable(
  fExpression: string,
  start: number,
  end: number,
  step: number,
  gExpression?: string,
  angle: AngleUnit = "DEG",
): TableRow[] {
  if (![start, end, step].every(Number.isFinite) || step === 0 ||
    (end - start) * step < 0) throw new RangeError("Argument ERROR");
  const count = Math.floor((end - start) / step + 1e-10) + 1;
  if (count < 1 || count > 200) throw new RangeError("Range ERROR");
  const rows: TableRow[] = [];
  for (let index = 0; index < count; index++) {
    const x = Number((start + index * step).toPrecision(14));
    const variables = { x: Rational.fromDecimal(String(x)) };
    rows.push({
      x,
      f: calculateExpression(fExpression, angle, variables),
      ...(gExpression ? { g: calculateExpression(gExpression, angle, variables) } : {}),
    });
  }
  return rows;
}
