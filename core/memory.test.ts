import { describe, expect, it } from "vitest";
import {
  EMPTY_MEMORY,
  adjustIndependentMemory,
  extractExpressionVariables,
  parseMemoryValue,
  storeMemoryValue,
  toExactMemory,
} from "./memory";

describe("calculator variable memory", () => {
  it("parses exact integer, decimal, and fraction values", () => {
    expect(parseMemoryValue("12").toFractionString()).toBe("12");
    expect(parseMemoryValue("0.125").toFractionString()).toBe("1/8");
    expect(parseMemoryValue("7/3").toFractionString()).toBe("7/3");
  });

  it("provides all nine named variables and Ans/PreAns", () => {
    const values = toExactMemory({ a: "7/3", x: "4" }, "9", "8");
    expect(values.a.toFractionString()).toBe("7/3");
    expect(values.x.toFractionString()).toBe("4");
    expect(values.ans.toFractionString()).toBe("9");
    expect(values.preans.toFractionString()).toBe("8");
    expect(values.z.toFractionString()).toBe("0");
  });

  it("extracts only calculator variables from expressions", () => {
    expect(extractExpressionVariables("3A+B+sin(x)+sqrt(y)+M")).toEqual(["a", "b", "x", "y", "m"]);
    expect(extractExpressionVariables("1E-3 + e + pi + cos(z)")).toEqual(["z"]);
    expect(extractExpressionVariables("E + 1E-3 + F")).toEqual(["e", "f"]);
    expect(extractExpressionVariables("Ans + PreAns + log(10)")).toEqual([]);
  });

  it("stores a variable without changing other values", () => {
    const updated = storeMemoryValue(EMPTY_MEMORY, "b", "15/4");
    expect(updated.b).toBe("15/4");
    expect(updated.a).toBe("0");
  });

  it("adds and subtracts Ans from independent M memory without losing precision", () => {
    const added = adjustIndependentMemory({ ...EMPTY_MEMORY, m: "1/3" }, "1/6", "add");
    expect(added.m).toBe("1/2");
    const subtracted = adjustIndependentMemory(added, "3/4", "subtract");
    expect(subtracted.m).toBe("-1/4");
    expect(subtracted.a).toBe("0");
  });

  it("rejects division by zero in stored fractions", () => {
    expect(() => parseMemoryValue("1/0")).toThrow();
  });
});
