export type NumericBase = 2 | 8 | 10 | 16;
export type BaseOperation = "add" | "subtract" | "multiply" | "divide" | "and" | "or" | "xor" | "xnor" | "not" | "neg";

const MIN_INT32 = -(1n << 31n);
const MAX_INT32 = (1n << 31n) - 1n;
const MASK_32 = (1n << 32n) - 1n;
function assertInt32(value: bigint): bigint {
  if (value < MIN_INT32 || value > MAX_INT32) throw new RangeError("Math ERROR");
  return value;
}
function toSigned32(value: bigint): bigint {
  const unsigned = value & MASK_32;
  return unsigned >= (1n << 31n) ? unsigned - (1n << 32n) : unsigned;
}
function toUnsigned32(value: bigint): bigint { return value & MASK_32; }
function widthFor(base: NumericBase): number { return base === 2 ? 32 : base === 8 ? 11 : base === 16 ? 8 : 0; }

function validateBase(base: number): asserts base is NumericBase {
  if (base !== 2 && base !== 8 && base !== 10 && base !== 16) throw new RangeError("Argument ERROR");
}

export function parseBaseValue(source: string, base: NumericBase): bigint {
  validateBase(base);
  const input = source.trim();
  const explicitNegative = input.startsWith("-");
  const unsignedInput = input.replace(/^[+-]/, "");
  const prefix = /^0([xob])/i.exec(unsignedInput)?.[1]?.toLowerCase();
  const expectedPrefix = base === 16 ? "x" : base === 2 ? "b" : base === 8 ? "o" : undefined;
  if (prefix && prefix !== expectedPrefix) throw new RangeError("Syntax ERROR");
  const text = prefix ? unsignedInput.slice(2) : unsignedInput;
  if (!text || !/^[0-9a-f]+$/i.test(text)) throw new RangeError("Syntax ERROR");
  let result = 0n;
  for (const character of text.toLowerCase()) {
    const digit = BigInt(parseInt(character, 16));
    if (digit >= BigInt(base)) throw new RangeError("Syntax ERROR");
    result = result * BigInt(base) + digit;
  }
  if (explicitNegative) result = -result;
  else if (base !== 10 && text.length === widthFor(base) && result >= (1n << 31n)) {
    result -= (1n << 32n);
  }
  return assertInt32(result);
}

export function formatBaseValue(value: bigint, base: NumericBase): string {
  validateBase(base);
  assertInt32(value);
  if (base === 10) return value.toString(10);
  if (value >= 0n) return value.toString(base).toUpperCase();
  return (value + (1n << 32n)).toString(base).toUpperCase().padStart(widthFor(base), "0");
}

export function convertBase(source: string, from: NumericBase, to: NumericBase): string {
  return formatBaseValue(parseBaseValue(source, from), to);
}

export function calculateBaseOperation(
  operation: BaseOperation,
  left: bigint,
  right?: bigint,
): bigint {
  assertInt32(left);
  if (right !== undefined) assertInt32(right);
  const a = toUnsigned32(left);
  const b = right === undefined ? 0n : toUnsigned32(right);
  switch (operation) {
    case "add": if (right === undefined) break; return assertInt32(left + right);
    case "subtract": if (right === undefined) break; return assertInt32(left - right);
    case "multiply": if (right === undefined) break; return assertInt32(left * right);
    case "divide":
      if (right === undefined) break;
      if (right === 0n) throw new RangeError("Math ERROR");
      return assertInt32(left / right);
    case "and": if (right === undefined) break; return toSigned32(a & b);
    case "or": if (right === undefined) break; return toSigned32(a | b);
    case "xor": if (right === undefined) break; return toSigned32(a ^ b);
    case "xnor": if (right === undefined) break; return toSigned32(~(a ^ b));
    case "not": return toSigned32(~a);
    case "neg": return assertInt32(-left);
  }
  throw new RangeError("Argument ERROR");
}
