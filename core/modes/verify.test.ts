import { describe, expect, it } from "vitest";
import { parseAndVerify, verifyComparison } from "./verify";

describe("fx-580VN X verify mode engine", () => {
  it("verifies equality and inequality relations", () => {
    expect(verifyComparison("2+3", "=", "5")).toBe(true);
    expect(verifyComparison("2+3", "≠", "6")).toBe(true);
    expect(verifyComparison("2", "<", "3")).toBe(true);
    expect(verifyComparison("3", ">", "2")).toBe(true);
    expect(verifyComparison("3", "≤", "3")).toBe(true);
    expect(verifyComparison("4", "≥", "3")).toBe(true);
  });
  it("returns false when a comparison is not satisfied", () => {
    expect(verifyComparison("2+3", "=", "6")).toBe(false);
    expect(verifyComparison("2", "≥", "3")).toBe(false);
    expect(verifyComparison("1/3", "=", "2/6")).toBe(true);
  });
  it("parses complete verification expressions", () => {
    expect(parseAndVerify("2+3=5")).toBe(true);
    expect(parseAndVerify("sin(30)>0", "DEG")).toBe(true);
    expect(parseAndVerify("sin(100)=1", "GRA")).toBe(true);
    expect(parseAndVerify("1/3=2/6")).toBe(true);
  });
  it("rejects expressions without a comparison operator", () => {
    expect(() => parseAndVerify("2+3")).toThrow("Syntax ERROR");
  });
});
