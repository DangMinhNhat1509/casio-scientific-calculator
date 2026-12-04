import { Rational } from "./numeric/rational";

export const MEMORY_VARIABLES = ["a", "b", "c", "d", "e", "f", "x", "y", "z", "m"] as const;
export type MemoryVariable = typeof MEMORY_VARIABLES[number];
export type MemoryState = Record<MemoryVariable, string>;
export type MemoryInput = Partial<Record<MemoryVariable, string>> & { m?: string };

export const EMPTY_MEMORY: MemoryState = {
  a: "0", b: "0", c: "0", d: "0", e: "0",
  f: "0", x: "0", y: "0", z: "0", m: "0",
};

export function parseMemoryValue(source: string): Rational {
  const value = source.trim();
  const fraction = value.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fraction) return new Rational(BigInt(fraction[1]), BigInt(fraction[2]));
  return Rational.fromDecimal(value);
}

export function toExactMemory(
  memory: MemoryInput,
  ans = "0",
  preAns = "0",
): Record<string, Rational> {
  const result: Record<string, Rational> = {
    ans: parseMemoryValue(ans),
    preans: parseMemoryValue(preAns),
  };
  for (const variable of MEMORY_VARIABLES) {
    result[variable] = parseMemoryValue(memory[variable] ?? "0");
  }
  return result;
}

export function storeMemoryValue(
  memory: MemoryState,
  variable: MemoryVariable,
  value: string,
): MemoryState {
  return { ...memory, [variable]: value };
}

/** Adds or subtracts the current answer from the independent M memory exactly. */
export function adjustIndependentMemory(
  memory: MemoryState,
  answer: string,
  operation: "add" | "subtract",
): MemoryState {
  const current = parseMemoryValue(memory.m);
  const operand = parseMemoryValue(answer);
  const next = operation === "add"
    ? current.add(operand)
    : current.subtract(operand);
  return storeMemoryValue(memory, "m", next.toFractionString());
}

/**
 * Finds calculator variables used in an expression without mistaking function
 * names, scientific notation exponents, or the lowercase e constant for E.
 */
export function extractExpressionVariables(expression: string): MemoryVariable[] {
  const found = new Set<MemoryVariable>();
  for (const match of expression.matchAll(/[A-Za-z]+/g)) {
    const token = match[0];
    if (token.length !== 1) continue;
    const variable = token.toLowerCase();
    if (!MEMORY_VARIABLES.includes(variable as MemoryVariable)) continue;
    const index = match.index ?? 0;
    const previous = expression[index - 1] ?? "";
    const following = expression.slice(index + 1);
    if (token === "E" && /\d/.test(previous) && /^[+-]?\d/.test(following)) continue;
    if (token === "e") continue;
    found.add(variable as MemoryVariable);
  }
  return MEMORY_VARIABLES.filter(variable => found.has(variable));
}
