import { AngleUnit, evaluateExpression, formatResult } from "../evaluate";
import { evaluateExactArithmetic } from "./exact-arithmetic";

/**
 * Uses exact rational arithmetic whenever the expression is supported by the
 * exact grammar. Scientific/transcendental functions fall back to the
 * floating-point evaluator until they receive dedicated numeric implementations.
 */
export function calculateExpression(source: string, angleUnit: AngleUnit = "DEG"): string {
  try {
    const exact = evaluateExactArithmetic(source);
    if (/[.eE]/.test(source)) {
      try {
        return exact.toFiniteDecimalString();
      } catch {
        return exact.toFractionString();
      }
    }
    return exact.toFractionString();
  } catch {
    return formatResult(evaluateExpression(source, angleUnit));
  }
}
