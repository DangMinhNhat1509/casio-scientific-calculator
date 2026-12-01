import { describe, expect, it } from "vitest";
import { toPolar, toRectangular } from "./coordinates";

describe("fx-580VN X Pol/Rec coordinate conversion", () => {
  it("converts rectangular coordinates to polar coordinates in degrees", () => {
    const result = toPolar(Math.sqrt(2), Math.sqrt(2), "DEG");
    expect(result.radius).toBeCloseTo(2, 12);
    expect(result.angle).toBeCloseTo(45, 12);
  });

  it("converts rectangular coordinates to polar coordinates in gradians", () => {
    const result = toPolar(1, 1, "GRA");
    expect(result.radius).toBeCloseTo(Math.sqrt(2), 12);
    expect(result.angle).toBeCloseTo(50, 12);
    expect(toRectangular(2, 50, "GRA").x).toBeCloseTo(Math.sqrt(2), 12);
    expect(toRectangular(2, 50, "GRA").y).toBeCloseTo(Math.sqrt(2), 12);
  });

  it("converts rectangular coordinates to polar coordinates in radians", () => {
    const result = toPolar(Math.sqrt(3), 1, "RAD");
    expect(result.radius).toBeCloseTo(2, 12);
    expect(result.angle).toBeCloseTo(Math.PI / 6, 12);
  });

  it("normalizes the polar angle to the calculator's signed range", () => {
    expect(toPolar(-1, 0, "DEG").angle).toBeCloseTo(180, 12);
    expect(toPolar(0, -1, "DEG").angle).toBeCloseTo(-90, 12);
    expect(toPolar(0, 0, "DEG")).toEqual({ radius: 0, angle: 0 });
  });

  it("converts polar coordinates back to rectangular coordinates", () => {
    expect(toRectangular(Math.sqrt(2), 45, "DEG").x).toBeCloseTo(1, 12);
    expect(toRectangular(Math.sqrt(2), 45, "DEG").y).toBeCloseTo(1, 12);
    expect(toRectangular(2, Math.PI / 6, "RAD").x).toBeCloseTo(Math.sqrt(3), 12);
    expect(toRectangular(2, Math.PI / 6, "RAD").y).toBeCloseTo(1, 12);
  });

  it("rejects invalid coordinate ranges", () => {
    expect(() => toPolar(Number.NaN, 1)).toThrow("Math ERROR");
    expect(() => toPolar(1e100, 1)).toThrow("Math ERROR");
    expect(() => toRectangular(-1, 45)).toThrow("Math ERROR");
    expect(() => toRectangular(1, Number.POSITIVE_INFINITY)).toThrow("Math ERROR");
  });
});
