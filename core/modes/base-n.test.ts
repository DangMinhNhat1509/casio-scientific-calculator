import { describe, expect, it } from "vitest";
import {
  calculateBaseOperation, convertBase, formatBaseValue, parseBaseValue,
} from "./base-n";

describe("fx-580VN X Base-N engine", () => {
  it("converts values between binary, octal, decimal and hexadecimal", () => {
    expect(convertBase("101101", 2, 10)).toBe("45");
    expect(convertBase("57", 8, 16)).toBe("2F");
    expect(convertBase("FF", 16, 2)).toBe("11111111");
  });
  it("parses and formats signed integer results", () => {
    expect(parseBaseValue("FF", 16)).toBe(255n);
    expect(formatBaseValue(-10n, 16)).toBe("-A");
    expect(parseBaseValue("-A", 16)).toBe(-10n);
  });
  it("supports arithmetic and bitwise operations", () => {
    expect(calculateBaseOperation("add", 12n, 3n)).toBe(15n);
    expect(calculateBaseOperation("subtract", 12n, 20n)).toBe(-8n);
    expect(calculateBaseOperation("multiply", 7n, 6n)).toBe(42n);
    expect(calculateBaseOperation("and", 6n, 3n)).toBe(2n);
    expect(calculateBaseOperation("or", 6n, 3n)).toBe(7n);
    expect(calculateBaseOperation("xor", 6n, 3n)).toBe(5n);
    expect(calculateBaseOperation("not", 0n)).toBe(-1n);
  });
  it("rejects invalid digits, bases and division by zero", () => {
    expect(() => parseBaseValue("102", 2)).toThrow("Math ERROR");
    expect(() => convertBase("10", 10, 16)).not.toThrow();
    expect(() => calculateBaseOperation("divide", 10n, 0n)).toThrow("Math ERROR");
  });
});
