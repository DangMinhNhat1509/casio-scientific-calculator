import { describe, expect, it } from "vitest";
import {
  binomialCdf, binomialPmf, inverseNormal, normalCdf, normalPdf,
  poissonCdf, poissonPmf,
} from "./distribution";

describe("fx-580VN X distribution engine", () => {
  it("calculates normal density and interval probability", () => {
    expect(normalPdf(0)).toBeCloseTo(0.39894228, 7);
    expect(normalCdf(-1.96, 1.96)).toBeCloseTo(0.95, 3);
    expect(normalCdf(-1, 1)).toBeCloseTo(0.682689492137, 11);
    expect(normalCdf(8, 9)).toBeCloseTo(6.21983198586583e-16, 26);
    expect(normalCdf(-9, -8)).toBeCloseTo(6.21983198586583e-16, 26);
    expect(normalCdf(8, 8.1)).toBeGreaterThan(0);
    expect(normalCdf(-1e308, 1e308)).toBeCloseTo(1, 15);
  });
  it("calculates inverse normal quantiles", () => {
    expect(inverseNormal(0.5)).toBeCloseTo(0, 8);
    expect(inverseNormal(0.975)).toBeCloseTo(1.95996, 4);
  });
  it("calculates binomial probability and cumulative probability", () => {
    expect(binomialPmf(5, 0.5, 2)).toBeCloseTo(0.3125);
    expect(binomialCdf(5, 0.5, 2)).toBeCloseTo(0.5);
    expect(binomialPmf(15, 0.6, 10)).toBeCloseTo(0.18594, 5);
    expect(binomialCdf(15, 0.6, 14)).toBeCloseTo(0.99952982, 7);
    expect(binomialPmf(1000, 0.5, 500)).toBeGreaterThan(0);
    expect(binomialPmf(15, 0.6, 10)).toBeCloseTo(0.18594, 5);
    expect(binomialCdf(15, 0.6, 14)).toBeCloseTo(0.99952982, 7);
    expect(binomialPmf(1000, 0.5, 500)).toBeGreaterThan(0);
  });
  it("calculates Poisson probability and cumulative probability", () => {
    expect(poissonPmf(2, 2)).toBeCloseTo(0.270670566);
    expect(poissonCdf(2, 2)).toBeCloseTo(0.676676416);
    expect(poissonPmf(0, 0)).toBe(1);
    expect(poissonCdf(0, 4)).toBe(1);
    expect(poissonPmf(0, 1)).toBe(0);
    expect(poissonPmf(200, 200)).toBeGreaterThan(0);
    expect(poissonPmf(0, 1)).toBe(0);
    expect(poissonPmf(200, 200)).toBeGreaterThan(0);
  });
  it("rejects invalid distribution parameters", () => {
    expect(() => normalPdf(0, 0, 0)).toThrow("Math ERROR");
    expect(() => inverseNormal(1)).toThrow("Math ERROR");
    expect(() => binomialPmf(5, 1.5, 2)).toThrow("Math ERROR");
  });
});
