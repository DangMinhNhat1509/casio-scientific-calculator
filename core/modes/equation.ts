import { Rational } from "../numeric/rational";
import { ComplexNumber, complex, complexSqrt } from "./complex";

export function solveLinearSystem(coefficients: Rational[][], constants: Rational[]): Rational[] {
  const size = coefficients.length;
  if (size < 1 || size > 4 || constants.length !== size ||
    coefficients.some(row => row.length !== size)) throw new RangeError("Dimension ERROR");
  const augmented = coefficients.map((row, index) => [...row, constants[index]]);
  for (let column = 0; column < size; column++) {
    let pivot = column;
    while (pivot < size && augmented[pivot][column].numerator === 0n) pivot++;
    if (pivot === size) throw new RangeError("Math ERROR");
    if (pivot !== column) [augmented[pivot], augmented[column]] = [augmented[column], augmented[pivot]];
    const divisor = augmented[column][column];
    augmented[column] = augmented[column].map(value => value.divide(divisor));
    for (let row = 0; row < size; row++) {
      if (row === column) continue;
      const factor = augmented[row][column];
      augmented[row] = augmented[row].map((value, index) =>
        value.subtract(factor.multiply(augmented[column][index])));
    }
  }
  return augmented.map(row => row[size]);
}

export function solveQuadratic(a: number, b: number, c: number): ComplexNumber[] {
  if (![a, b, c].every(Number.isFinite)) throw new RangeError("Math ERROR");
  if (a === 0) {
    if (b === 0) throw new RangeError("Math ERROR");
    return [complex(-c / b)];
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant >= 0) {
    const root = Math.sqrt(discriminant);
    const q = -0.5 * (b + Math.sign(b || 1) * root);
    if (q === 0) return [complex(-b / (2 * a)), complex(-b / (2 * a))];
    return [complex(q / a), complex(c / q)].sort((x, y) => x.re - y.re);
  }
  const root = complexSqrt(complex(discriminant));
  return [
    complex(-b / (2 * a), root.im / (2 * a)),
    complex(-b / (2 * a), -root.im / (2 * a)),
  ];
}
