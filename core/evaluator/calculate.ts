import { AngleUnit, evaluateExpression, formatResult } from "../evaluate";
import { evaluateExactArithmetic, ExactVariables } from "./exact-arithmetic";

const MAX_CALCULATOR_MAGNITUDE = 9999999999n * 10n ** 90n;

function assertCalculatorRange(value: import("../numeric/rational").Rational): void {
  const magnitude = value.numerator < 0n ? -value.numerator : value.numerator;
  if (magnitude > MAX_CALCULATOR_MAGNITUDE * value.denominator) {
    throw new Error("Math ERROR");
  }
}

function isUnsupportedExactOperation(error: unknown): boolean {
  return error instanceof SyntaxError ||
    (error instanceof Error && error.message === "Unsupported exact operation");
}

/**
 * Uses exact rational arithmetic whenever the expression is supported by the
 * exact grammar. Scientific/transcendental functions fall back to the
 * floating-point evaluator until they receive dedicated numeric implementations.
 */
export function calculateExpression(source: string, angleUnit: AngleUnit = "DEG", variables: ExactVariables = {}): string {
  try {
    const exact = evaluateExactArithmetic(source, variables);
    assertCalculatorRange(exact);
    if (/[.eE]/.test(source)) {
      try {
        return exact.toFiniteDecimalString();
      } catch {
        return exact.toFractionString();
      }
    }
    return exact.toFractionString();
  } catch (error) {
    if (isUnsupportedExactOperation(error)) {
      try {
        return formatResult(evaluateExpression(source, angleUnit, Object.fromEntries(Object.entries(variables).map(([name, value]) => [name, value.toNumber()]))));
      } catch (fallbackError) {
        if (fallbackError instanceof Error && fallbackError.message === "Syntax ERROR") throw new Error("Math ERROR");
        throw fallbackError;
      }
    }
    if (error instanceof RangeError && error.message === "Division by zero") {
      throw new Error("Math ERROR");
    }
    if (error instanceof Error && error.message === "Math ERROR") throw error;
    throw new Error("Math ERROR");
  }
}
