import { describe, expect, it } from "vitest";
import { calculateRegression, linearRegression, predictRegressionX, predictRegressionY, summarizeStatistics } from "./statistics";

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
  it("calculates frequency-weighted statistics like repeated observations", () => {
    const weighted = summarizeStatistics([1, 2, 3], [2, 1, 2]);
    const expanded = summarizeStatistics([1, 1, 2, 3, 3]);
    expect(weighted.count).toBe(expanded.count);
    expect(weighted.mean).toBe(expanded.mean);
    expect(weighted.populationStdDev).toBeCloseTo(expanded.populationStdDev);
    expect(weighted.median).toBe(expanded.median);
  });
  it("calculates frequency-weighted linear regression", () => {
    const weighted = linearRegression([1, 2, 3], [3, 5, 7], [2, 1, 2]);
    const expanded = linearRegression([1, 1, 2, 3, 3], [3, 3, 5, 7, 7]);
    expect(weighted.slope).toBeCloseTo(expanded.slope);
    expect(weighted.intercept).toBeCloseTo(expanded.intercept);
    expect(weighted.correlation).toBeCloseTo(expanded.correlation);
  });
  it("calculates quadratic regression and both inverse predictions", () => {
    const result = calculateRegression("quadratic", [-2, -1, 0, 1, 2], [12, 3, 2, 9, 24]);
    expect(result.coefficients[0]).toBeCloseTo(2);
    expect(result.coefficients[1]).toBeCloseTo(3);
    expect(result.coefficients[2]).toBeCloseTo(4);
    expect(result.determination).toBeCloseTo(1);
    expect(predictRegressionY(result, 2)).toBeCloseTo(24);
    expect(predictRegressionX(result, 2)).toHaveLength(2);
  });
  it("calculates logarithmic, exponential, power and inverse regressions", () => {
    const logarithmic = calculateRegression("logarithmic", [1, Math.E, Math.E ** 2], [2, 4, 6]);
    expect(logarithmic.coefficients[0]).toBeCloseTo(2);
    expect(logarithmic.coefficients[1]).toBeCloseTo(2);
    const exponentialE = calculateRegression("exponential-e", [0, 1, 2], [3, 3 * Math.E, 3 * Math.E ** 2]);
    expect(exponentialE.coefficients[0]).toBeCloseTo(3);
    expect(exponentialE.coefficients[1]).toBeCloseTo(1);
    const exponentialAB = calculateRegression("exponential-ab", [0, 1, 2], [2, 6, 18]);
    expect(exponentialAB.coefficients[0]).toBeCloseTo(2);
    expect(exponentialAB.coefficients[1]).toBeCloseTo(3);
    const power = calculateRegression("power", [1, 2, 4], [2, 8, 32]);
    expect(power.coefficients[0]).toBeCloseTo(2);
    expect(power.coefficients[1]).toBeCloseTo(2);
    const inverse = calculateRegression("inverse", [1, 2, 4], [5, 3.5, 2.75]);
    expect(inverse.coefficients[0]).toBeCloseTo(2);
    expect(inverse.coefficients[1]).toBeCloseTo(3);
  });
  it("rejects transformed regression domains outside their definitions", () => {
    expect(() => calculateRegression("logarithmic", [0, 1], [1, 2])).toThrow("Math ERROR");
    expect(() => calculateRegression("exponential-e", [0, 1], [0, 2])).toThrow("Math ERROR");
    expect(() => calculateRegression("power", [-1, 1], [1, 2])).toThrow("Math ERROR");
    expect(() => calculateRegression("inverse", [0, 1], [1, 2])).toThrow("Math ERROR");
  });
  it("rejects invalid frequency data", () => {
    expect(() => summarizeStatistics([1, 2], [1, -1])).toThrow("Data ERROR");
    expect(() => summarizeStatistics([1, 2], [0, 0])).toThrow("Data ERROR");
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
