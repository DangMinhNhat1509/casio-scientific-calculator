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

function sortRoots(roots: ComplexNumber[]): ComplexNumber[] {
  return roots.map(root => Math.abs(root.im) <= 1e-10 * Math.max(1, Math.abs(root.re))
    ? complex(root.re, 0) : root)
    .sort((left, right) => left.re - right.re || right.im - left.im);
}

function solveCubicRoots(coefficients: [number, number, number, number]): ComplexNumber[] {
  const [a, b, c, d] = coefficients;
  const A = b / a, B = c / a, C = d / a;
  const p = B - A * A / 3;
  const q = 2 * A * A * A / 27 - A * B / 3 + C;
  const halfQ = q / 2, thirdP = p / 3;
  const firstTerm = halfQ * halfQ, secondTerm = thirdP * thirdP * thirdP;
  const discriminant = firstTerm + secondTerm;
  if (![A, B, C, p, q, discriminant].every(Number.isFinite)) throw new RangeError("Math ERROR");
  const tolerance = 1e-14 * (1 + Math.abs(firstTerm) + Math.abs(secondTerm));
  if (discriminant > tolerance) {
    const squareRoot = Math.sqrt(discriminant);
    const u = Math.cbrt(-halfQ + squareRoot);
    const v = Math.cbrt(-halfQ - squareRoot);
    const sum = u + v;
    const imaginary = Math.sqrt(3) * (u - v) / 2;
    return sortRoots([
      complex(sum - A / 3),
      complex(-sum / 2 - A / 3, imaginary),
      complex(-sum / 2 - A / 3, -imaginary),
    ]);
  }
  if (discriminant < -tolerance) {
    if (p >= 0) throw new RangeError("Math ERROR");
    const cosine = Math.max(-1, Math.min(1, (3 * q / (2 * p)) * Math.sqrt(-3 / p)));
    const angle = Math.acos(cosine) / 3;
    const radius = 2 * Math.sqrt(-p / 3);
    return sortRoots(Array.from({ length: 3 }, (_, index) =>
      complex(radius * Math.cos(angle - 2 * Math.PI * index / 3) - A / 3)));
  }
  const u = Math.cbrt(-halfQ);
  return sortRoots([complex(2 * u - A / 3), complex(-u - A / 3), complex(-u - A / 3)]);
}

function solveComplexQuadratic(linear: ComplexNumber, constant: ComplexNumber): ComplexNumber[] {
  const discriminant = complexSubtract(
    complexMultiply(linear, linear),
    complexMultiply(complex(4), constant),
  );
  const root = complexSqrt(discriminant);
  const negativeLinear = complex(-linear.re, -linear.im);
  const denominator = complex(2);
  return [
    complexDivide(complexAdd(negativeLinear, root), denominator),
    complexDivide(complexSubtract(negativeLinear, root), denominator),
  ];
}

function solveQuarticRoots(coefficients: [number, number, number, number, number]): ComplexNumber[] {
  const [a, b, c, d, e] = coefficients;
  const A = b / a, B = c / a, C = d / a, D = e / a;
  const p = B - 3 * A * A / 8;
  const q = C - A * B / 2 + A * A * A / 8;
  const r = D - A * C / 4 + A * A * B / 16 - 3 * A * A * A * A / 256;
  if (![A, B, C, D, p, q, r].every(Number.isFinite)) throw new RangeError("Math ERROR");

  let depressedRoots: ComplexNumber[];
  const qTolerance = 1e-13 * (1 + Math.abs(p) + Math.abs(r));
  if (Math.abs(q) <= qTolerance) {
    const squaredRoots = solveComplexQuadratic(complex(p), complex(r));
    depressedRoots = squaredRoots.flatMap(value => {
      const root = complexSqrt(value);
      return [root, complex(-root.re, -root.im)];
    });
  } else {
    const resolvent = solveCubicRoots([1, 2 * p, p * p - 4 * r, -q * q]);
    const realRoots = resolvent.filter(root => Math.abs(root.im) <= 1e-8);
    const selected = (realRoots.length ? realRoots : resolvent)
      .reduce((best, root) => root.re > best.re ? root : best);
    const z = complex(selected.re, 0);
    const m = complexSqrt(z);
    if (complexMagnitude(m) < 1e-14) throw new RangeError("Math ERROR");
    const qOverTwoM = complexDivide(complex(q), complexMultiply(complex(2), m));
    const base = complex((p + selected.re) / 2);
    const firstConstant = complexSubtract(base, qOverTwoM);
    const secondConstant = complexAdd(base, qOverTwoM);
    depressedRoots = [
      ...solveComplexQuadratic(complex(-m.re, -m.im), firstConstant),
      ...solveComplexQuadratic(m, secondConstant),
    ];
  }

  return sortRoots(depressedRoots.map(root => complex(root.re - A / 4, root.im)));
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
  if (degree === 3) return solveCubicRoots(coefficients as [number, number, number, number]);
  return solveQuarticRoots(coefficients as [number, number, number, number, number]);
}
