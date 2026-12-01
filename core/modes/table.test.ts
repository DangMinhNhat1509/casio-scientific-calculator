import { describe, expect, it } from "vitest";
import { generateTable } from "./table";

describe("fx-580VN X table mode engine", () => {
  it("generates a single-function value table", () => {
    expect(generateTable("x^2+1", -2, 2, 1)).toEqual([
      { x: -2, f: "5" }, { x: -1, f: "2" }, { x: 0, f: "1" },
      { x: 1, f: "2" }, { x: 2, f: "5" },
    ]);
  });
  it("generates two-function tables with the selected angle unit", () => {
    const rows = generateTable("sin(x)", 0, 90, 45, "cos(x)", "DEG");
    expect(rows.map(row => row.f)).toEqual(["0", "0.707106781187", "1"]);
    expect(rows.map(row => row.g)).toEqual(["1", "0.707106781187", "0"]);
  });
  it("evaluates trigonometric functions in gradians", () => {
    const rows = generateTable("sin(x)", 0, 100, 50, "cos(x)", "GRA");
    expect(rows.map(row => Number(row.f))).toEqual([0, Math.SQRT1_2, 1]);
    expect(rows.map(row => Number(row.g))).toEqual([1, Math.SQRT1_2, 0]);
  });
  it("rejects invalid ranges and excessive row counts", () => {
    expect(() => generateTable("x", 0, 10, 0)).toThrow("Argument ERROR");
    expect(() => generateTable("x", 10, 0, 1)).toThrow("Argument ERROR");
    expect(() => generateTable("x", 0, 500, 1)).toThrow("Range ERROR");
  });
});
