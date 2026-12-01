export type NumericBase = 2 | 8 | 10 | 16;
export type BaseOperation = "add" | "subtract" | "multiply" | "divide" | "and" | "or" | "xor" | "not";

function validateBase(base: number): asserts base is NumericBase {
  if (base !== 2 && base !== 8 && base !== 10 && base !== 16) throw new RangeError("Argument ERROR");
}

export function parseBaseValue(source: string, base: NumericBase): bigint {
  validateBase(base);
  const input = source.trim();
  const sign = input.startsWith("-") ? -1n : 1n;
  const text = input.replace(/^[+-]/, "").replace(/^0[xob]/i, "");
  if (!text || !/^[0-9a-f]+$/i.test(text)) throw new RangeError("Syntax ERROR");
  const value = parseInt(text[0], 16);
  if (value >= base) throw new RangeError("Math ERROR");
  let result = 0n;
  for (const character of text.toLowerCase()) {
    const digit = BigInt(parseInt(character, 16));
    if (digit >= BigInt(base)) throw new RangeError("Math ERROR");
    result = result * BigInt(base) + digit;
  }
  return result * sign;
}

export function formatBaseValue(value: bigint, base: NumericBase): string {
  validateBase(base);
  return value.toString(base).toUpperCase();
}

export function convertBase(source: string, from: NumericBase, to: NumericBase): string {
  return formatBaseValue(parseBaseValue(source, from), to);
}

export function calculateBaseOperation(
  operation: BaseOperation,
  left: bigint,
  right?: bigint,
): bigint {
  switch (operation) {
    case "add": if (right === undefined) break; return left + right;
    case "subtract": if (right === undefined) break; return left - right;
    case "multiply": if (right === undefined) break; return left * right;
    case "divide":
      if (right === undefined) break;
      if (right === 0n) throw new RangeError("Math ERROR");
      return left / right;
    case "and": if (right === undefined) break; return left & right;
    case "or": if (right === undefined) break; return left | right;
    case "xor": if (right === undefined) break; return left ^ right;
    case "not": return ~left;
  }
  throw new RangeError("Argument ERROR");
}
