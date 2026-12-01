import { Rational } from "../numeric/rational";

export type Matrix = Rational[][];
const ZERO = () => new Rational(0n);
const ONE = () => new Rational(1n);

function validate(matrix: Matrix): void {
  if (!Array.isArray(matrix) || matrix.length < 1 || matrix.length > 4 ||
    !Array.isArray(matrix[0]) || matrix[0].length < 1 || matrix[0].length > 4 ||
    matrix.some(row => !Array.isArray(row) || row.length !== matrix[0].length)) {
    throw new RangeError("Dimension ERROR");
  }
}

function validateSquare(matrix: Matrix): void {
  validate(matrix);
  if (matrix.length !== matrix[0].length) throw new RangeError("Dimension ERROR");
}

function sameShape(a: Matrix, b: Matrix): void {
  validate(a); validate(b);
  if (a.length !== b.length || a[0].length !== b[0].length) throw new RangeError("Dimension ERROR");
}

export function matrixFromNumbers(values: number[][]): Matrix {
  if (!Array.isArray(values) || values.length < 1 || values.length > 4 ||
    values.some(row => row.length !== values[0].length || row.length < 1 || row.length > 4)) {
    throw new RangeError("Dimension ERROR");
  }
  return values.map(row => row.map(value => Rational.fromDecimal(String(value))));
}

export function matrixAdd(a: Matrix, b: Matrix): Matrix {
  sameShape(a, b);
  return a.map((row, i) => row.map((value, j) => value.add(b[i][j])));
}

export function matrixSubtract(a: Matrix, b: Matrix): Matrix {
  sameShape(a, b);
  return a.map((row, i) => row.map((value, j) => value.subtract(b[i][j])));
}

export function matrixMultiply(a: Matrix, b: Matrix): Matrix {
  validate(a); validate(b);
  if (a[0].length !== b.length) throw new RangeError("Dimension ERROR");
  return a.map(row => b[0].map((_, column) => {
    let total = ZERO();
    for (let k = 0; k < b.length; k++) total = total.add(row[k].multiply(b[k][column]));
    return total;
  }));
}

export function matrixTranspose(matrix: Matrix): Matrix {
  validate(matrix);
  return matrix[0].map((_, column) => matrix.map(row => row[column]));
}

export function matrixIdentity(size: number): Matrix {
  if (!Number.isInteger(size) || size < 1 || size > 4) throw new RangeError("Dimension ERROR");
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => row === column ? ONE() : ZERO()));
}

export function matrixDeterminant(matrix: Matrix): Rational {
  validateSquare(matrix);
  const n = matrix.length;
  const work = matrix.map(row => row.slice());
  let determinant = ONE();
  let sign = 1n;
  for (let column = 0; column < n; column++) {
    let pivot = column;
    while (pivot < n && work[pivot][column].numerator === 0n) pivot++;
    if (pivot === n) return ZERO();
    if (pivot !== column) {
      [work[pivot], work[column]] = [work[column], work[pivot]];
      sign = -sign;
    }
    const pivotValue = work[column][column];
    determinant = determinant.multiply(pivotValue);
    for (let row = column + 1; row < n; row++) {
      const factor = work[row][column].divide(pivotValue);
      for (let j = column + 1; j < n; j++) {
        work[row][j] = work[row][j].subtract(factor.multiply(work[column][j]));
      }
      work[row][column] = ZERO();
    }
  }
  return sign < 0n ? determinant.negate() : determinant;
}

export function matrixInverse(matrix: Matrix): Matrix {
  validateSquare(matrix);
  const n = matrix.length;
  const left = matrix.map(row => row.slice());
  const right = matrixIdentity(n);
  for (let column = 0; column < n; column++) {
    let pivot = column;
    while (pivot < n && left[pivot][column].numerator === 0n) pivot++;
    if (pivot === n) throw new RangeError("Math ERROR");
    if (pivot !== column) {
      [left[pivot], left[column]] = [left[column], left[pivot]];
      [right[pivot], right[column]] = [right[column], right[pivot]];
    }
    const divisor = left[column][column];
    left[column] = left[column].map(value => value.divide(divisor));
    right[column] = right[column].map(value => value.divide(divisor));
    for (let row = 0; row < n; row++) {
      if (row === column) continue;
      const factor = left[row][column];
      left[row] = left[row].map((value, j) => value.subtract(factor.multiply(left[column][j])));
      right[row] = right[row].map((value, j) => value.subtract(factor.multiply(right[column][j])));
    }
  }
  return right;
}

export function matrixTrace(matrix: Matrix): Rational {
  validateSquare(matrix);
  let result = ZERO();
  for (let i = 0; i < matrix.length; i++) result = result.add(matrix[i][i]);
  return result;
}

export function matrixScale(matrix: Matrix, scalar: Rational): Matrix {
  validate(matrix);
  return matrix.map(row => row.map(value => value.multiply(scalar)));
}

export function matrixAbsolute(matrix: Matrix): Matrix {
  validate(matrix);
  return matrix.map(row => row.map(value => value.abs()));
}

export function matrixPower(matrix: Matrix, exponent: number): Matrix {
  validateSquare(matrix);
  if (!Number.isInteger(exponent) || Math.abs(exponent) > 10) throw new RangeError("Math ERROR");
  if (exponent === 0) return matrixIdentity(matrix.length);
  let base = exponent < 0 ? matrixInverse(matrix) : matrix;
  let power = Math.abs(exponent);
  let result = matrixIdentity(matrix.length);
  while (power > 0) {
    if (power % 2 === 1) result = matrixMultiply(result, base);
    power = Math.floor(power / 2);
    if (power > 0) base = matrixMultiply(base, base);
  }
  return result;
}
