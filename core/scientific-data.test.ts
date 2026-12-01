import { describe, expect, it } from "vitest";
import { convertMeasurement, findScientificConstant, MEASUREMENT_CONVERSIONS, SCIENTIFIC_CONSTANTS } from "./scientific-data";

describe("fx-580VN X scientific constants", () => {
  it("contains all 47 manual constants across the six categories", () => {
    expect(SCIENTIFIC_CONSTANTS).toHaveLength(47);
    expect(new Set(SCIENTIFIC_CONSTANTS.map(item => item.category)).size).toBe(6);
    expect(findScientificConstant("c0")?.value).toBe(299792458);
    expect(findScientificConstant("NA")?.value).toBe(6.022140857e23);
    expect(findScientificConstant("muE")?.value).toBe(-928.4764620e-26);
  });

  it("contains the complete 40-command metric conversion catalogue", () => {
    expect(MEASUREMENT_CONVERSIONS).toHaveLength(40);
  });
});

describe("fx-580VN X metric conversions", () => {
  it("converts length, area, volume and mass", () => {
    expect(convertMeasurement(5, "cm-in")).toBeCloseTo(1.968503937, 8);
    expect(convertMeasurement(1, "acre-m2")).toBe(4046.856);
    expect(convertMeasurement(100, "g-oz")).toBeCloseTo(3.527396584, 8);
    expect(convertMeasurement(1, "galus-l")).toBe(3.785412);
  });

  it("converts velocity, pressure, energy and power", () => {
    expect(convertMeasurement(36, "kmh-ms")).toBeCloseTo(10, 8);
    expect(convertMeasurement(1, "atm-pa")).toBe(101325);
    expect(convertMeasurement(1, "j-cal")).toBe(0.2389029576);
    expect(convertMeasurement(1, "hp-kw")).toBe(0.7457);
  });

  it("uses affine temperature conversion formulas", () => {
    expect(convertMeasurement(-31, "c-f")).toBeCloseTo(-23.8, 10);
    expect(convertMeasurement(32, "f-c")).toBeCloseTo(0, 12);
    expect(convertMeasurement(100, "c-f")).toBe(212);
  });

  it("rejects unknown conversions and non-finite values", () => {
    expect(() => convertMeasurement(1, "unknown")).toThrow("Data ERROR");
    expect(() => convertMeasurement(Number.NaN, "cm-in")).toThrow("Data ERROR");
  });
});
