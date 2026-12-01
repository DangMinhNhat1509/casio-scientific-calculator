import { Rational } from "../numeric/rational";
import { type ComplexNumber, complex, complexAdd, complexSubtract, complexMultiply, complexDivide, complexMagnitude, complexSqrt } from "./complex";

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

function evaluatePolynomial(coefficients: number[], value: ComplexNumber): ComplexNumber {
  let result = complex(coefficients[0]);
  for (const coefficient of coefficients.slice(1)) {
    result = complexAdd(complexMultiply(result, value), complex(coefficient));
  }
  return result;
}

export function solvePolynomial(sourceCoefficients: number[]): ComplexNumber[] {
  if (sourceCoefficients.length < 2 || sourceCoefficients.length > 5 ||
    sourceCoefficients.some(value => !Number.isFinite(value))) throw new RangeError("Math ERROR");
  const firstNonZero = sourceCoefficients.findIndex(value => value !== 0);
  if (firstNonZero < 0) throw new RangeError("Math ERROR");
  const coefficients = sourceCoefficients.slice(firstNonZero);
  const degree = coefficients.length - 1;
  if (degree < 1) throw new RangeError("Math ERROR");
  if (degree === 1) return [complex(-coefficients[1] / coefficients[0])];
  if (degree === 2) return solveQuadratic(coefficients[0], coefficients[1], coefficients[2]);

  const normalized = coefficients.map(value => value / coefficients[0]);
  if (normalized.some(value => !Number.isFinite(value))) throw new RangeError("Math ERROR");
  const radius = 1 + Math.max(...normalized.slice(1).map(Math.abs));
  if (!Number.isFinite(radius)) throw new RangeError("Math ERROR");
  let roots = Array.from({ length: degree }, (_, index) => {
    const angle = 2 * Math.PI * (index + 0.5) / degree;
    return complex(radius * Math.cos(angle), radius * Math.sin(angle));
  });
  let converged = false;
  for (let iteration = 0; iteration < 5000; iteration++) {
    let maximumDelta = 0;
    const next = roots.map((root, index) => {
      const polynomialValue = evaluatePolynomial(normalized, root);
      let denominator = complex(1);
      roots.forEach((other, otherIndex) => {
        if (otherIndex !== index) denominator = complexMultiply(denominator, complexSubtract(root, other));
      });
      if (complexMagnitude(denominator) < 1e-24) {
        denominator = complexAdd(denominator, complex(1e-18, 1e-18));
      }
      const delta = complexDivide(polynomialValue, denominator);
      maximumDelta = Math.max(maximumDelta, complexMagnitude(delta));
      return complexSubtract(root, delta);
    });
    roots = next;
    if (maximumDelta <= 1e-12 * Math.max(1, radius)) {
      converged = true;
      break;
    }
  }

  const clusterTolerance = 1e-3;
  const remaining = [...roots];
  const clustered: ComplexNumber[] = [];
  while (remaining.length) {
    const seed = remaining.shift()!;
    const group = [seed];
    for (let index = remaining.length - 1; index >= 0; index--) {
      if (complexMagnitude(complexSubtract(remaining[index], seed)) <= clusterTolerance * Math.max(1, complexMagnitude(seed))) {
        group.push(remaining.splice(index, 1)[0]);
      }
    }
    const average = complex(
      group.reduce((sum, root) => sum + root.re, 0) / group.length,
      group.reduce((sum, root) => sum + root.im, 0) / group.length,
    );
    for (let count = 0; count < group.length; count++) clustered.push(average);
  }

  const coefficientScale = 1 + normalized.reduce((sum, value) => sum + Math.abs(value), 0);
  const results = clustered.map(root => {
    const normalizedRoot = Math.abs(root.im) <= 1e-9 * Math.max(1, Math.abs(root.re))
      ? complex(root.re, 0) : root;
    const residual = complexMagnitude(evaluatePolynomial(normalized, normalizedRoot));
    const scale = coefficientScale * Math.max(1, complexMagnitude(normalizedRoot)) ** degree;
    if (!Number.isFinite(residual) || residual > 1e-9 * scale) throw new RangeError("Math ERROR");
    return normalizedRoot;
  });
  if (!converged && results.length !== degree) throw new RangeError("Math ERROR");
  return results.sort((left, right) => left.re - right.re || right.im - left.im);
}
