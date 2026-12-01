import { describe, expect, it } from "vitest";
import {
  EMPTY_MEMORY,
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

  it("stores a variable without changing other values", () => {
    const updated = storeMemoryValue(EMPTY_MEMORY, "b", "15/4");
    expect(updated.b).toBe("15/4");
    expect(updated.a).toBe("0");
  });

  it("rejects division by zero in stored fractions", () => {
    expect(() => parseMemoryValue("1/0")).toThrow();
  });
});
