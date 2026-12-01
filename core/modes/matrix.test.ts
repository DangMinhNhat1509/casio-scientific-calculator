import { describe, expect, it } from "vitest";
import { Rational } from "../numeric/rational";
import {
  matrixAbsolute, matrixAdd, matrixDeterminant, matrixFromNumbers, matrixIdentity,
  matrixInverse, matrixMultiply, matrixPower, matrixScale, matrixSubtract, matrixTrace, matrixTranspose,
} from "./matrix";

const values = (matrix: ReturnType<typeof matrixFromNumbers>) =>
  matrix.map(row => row.map(value => value.toFractionString()));

describe("fx-580VN X matrix engine", () => {
  it("adds and subtracts matrices", () => {
    const a = matrixFromNumbers([[1, 2], [3, 4]]);
    const b = matrixFromNumbers([[5, 6], [7, 8]]);
    expect(values(matrixAdd(a, b))).toEqual([["6", "8"], ["10", "12"]]);
    expect(values(matrixSubtract(b, a))).toEqual([["4", "4"], ["4", "4"]]);
  });
  it("multiplies matrices", () => {
    const a = matrixFromNumbers([[1, 2], [3, 4]]);
    const b = matrixFromNumbers([[2, 0], [1, 2]]);
    expect(values(matrixMultiply(a, b))).toEqual([["4", "4"], ["10", "8"]]);
  });
  it("transposes and creates identity matrices", () => {
    expect(values(matrixTranspose(matrixFromNumbers([[1, 2, 3], [4, 5, 6]]))))
      .toEqual([["1", "4"], ["2", "5"], ["3", "6"]]);
    expect(values(matrixIdentity(3))).toEqual([["1", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]);
  });
  it("calculates exact determinant and trace", () => {
    const a = matrixFromNumbers([[1, 2], [3, 4]]);
    expect(matrixDeterminant(a).toFractionString()).toBe("-2");
    expect(matrixTrace(a).toFractionString()).toBe("5");
  });
  it("calculates an exact inverse", () => {
    const inverse = matrixInverse(matrixFromNumbers([[1, 2], [3, 4]]));
    expect(values(inverse)).toEqual([["-2", "1"], ["3/2", "-1/2"]]);
  });
  it("scales, powers and takes element-wise absolute values", () => {
    const a = matrixFromNumbers([[-1, 2], [3, 4]]);
    expect(values(matrixScale(a, new Rational(2n)))).toEqual([["-2", "4"], ["6", "8"]]);
    expect(values(matrixAbsolute(a))).toEqual([["1", "2"], ["3", "4"]]);
    expect(values(matrixPower(matrixFromNumbers([[1, 2], [3, 4]]), 2))).toEqual([["7", "10"], ["15", "22"]]);
    expect(values(matrixPower(matrixFromNumbers([[1, 2], [3, 4]]), 0))).toEqual([["1", "0"], ["0", "1"]]);
  });
  it("rejects rectangular input for square-only operations", () => {
    const rectangular = matrixFromNumbers([[1, 2, 3], [4, 5, 6]]);
    expect(() => matrixDeterminant(rectangular)).toThrow("Dimension ERROR");
    expect(() => matrixInverse(rectangular)).toThrow("Dimension ERROR");
    expect(() => matrixTrace(rectangular)).toThrow("Dimension ERROR");
  });
  it("detects singular matrices and invalid dimensions", () => {
    expect(() => matrixInverse(matrixFromNumbers([[1, 2], [2, 4]]))).toThrow("Math ERROR");
    expect(() => matrixIdentity(5)).toThrow("Dimension ERROR");
  });
});
