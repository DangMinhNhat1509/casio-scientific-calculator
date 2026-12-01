import { describe, expect, it } from "vitest";
import { linearRegression, summarizeStatistics } from "./statistics";

describe("fx-580VN X statistics engine", () => {
  it("calculates descriptive statistics", () => {
    const result = summarizeStatistics([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(result.count).toBe(8);
    expect(result.sum).toBe(40);
    expect(result.mean).toBe(5);
    expect(result.populationStdDev).toBe(2);
    expect(result.minimum).toBe(2);
    expect(result.maximum).toBe(9);
    expect(result.median).toBe(4.5);
  });
  it("calculates linear regression coefficients and correlation", () => {
    const result = linearRegression([1, 2, 3, 4], [3, 5, 7, 9]);
    expect(result.slope).toBe(2);
    expect(result.intercept).toBe(1);
    expect(result.correlation).toBeCloseTo(1);
    expect(result.determination).toBeCloseTo(1);
  });
  it("rejects invalid data and degenerate x values", () => {
    expect(() => summarizeStatistics([])).toThrow("Data ERROR");
    expect(() => linearRegression([1, 1], [2, 3])).toThrow("Math ERROR");
  });
});
