import { describe, expect, it } from "vitest";
import {
  vectorAdd, vectorAngle, vectorCross, vectorDot, vectorFromNumbers,
  vectorMagnitude, vectorScale, vectorSubtract, vectorUnit,
} from "./vector";
import { Rational } from "../numeric/rational";

const values = (vector: ReturnType<typeof vectorFromNumbers>) =>
  vector.map(value => value.toFractionString());

describe("fx-580VN X vector engine", () => {
  it("adds, subtracts and scales vectors exactly", () => {
    const a = vectorFromNumbers([1, 2, 3]);
    const b = vectorFromNumbers([3, 2, 1]);
    expect(values(vectorAdd(a, b))).toEqual(["4", "4", "4"]);
    expect(values(vectorSubtract(a, b))).toEqual(["-2", "0", "2"]);
    expect(values(vectorScale(a, new Rational(2n)))).toEqual(["2", "4", "6"]);
  });
  it("calculates dot and cross products exactly", () => {
    const a = vectorFromNumbers([1, 0, 0]);
    const b = vectorFromNumbers([0, 1, 0]);
    expect(vectorDot(a, b).toFractionString()).toBe("0");
    expect(values(vectorCross(a, b))).toEqual(["0", "0", "1"]);
  });
  it("calculates magnitude, unit vector and angle", () => {
    const a = vectorFromNumbers([3, 4]);
    expect(vectorMagnitude(a)).toBe(5);
    expect(vectorUnit(a)).toEqual([0.6, 0.8]);
    expect(vectorAngle(a, vectorFromNumbers([4, -3]))).toBeCloseTo(90);
    expect(vectorAngle(a, vectorFromNumbers([4, -3]), "RAD")).toBeCloseTo(Math.PI / 2);
  });
  it("rejects incompatible dimensions and zero-vector normalization", () => {
    expect(() => vectorAdd(vectorFromNumbers([1, 2]), vectorFromNumbers([1, 2, 3]))).toThrow("Dimension ERROR");
    expect(() => vectorUnit(vectorFromNumbers([0, 0]))).toThrow("Math ERROR");
    expect(() => vectorCross(vectorFromNumbers([1, 2]), vectorFromNumbers([2, 1]))).toThrow("Dimension ERROR");
    expect(() => vectorAngle(vectorFromNumbers([0, 0]), vectorFromNumbers([1, 0]))).toThrow("Math ERROR");
  });
});
