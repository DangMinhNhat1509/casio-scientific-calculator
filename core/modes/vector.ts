import { Rational } from "../numeric/rational";

export type Vector = Rational[];

function validate(vector: Vector): void {
  if (!Array.isArray(vector) || (vector.length !== 2 && vector.length !== 3)) {
    throw new RangeError("Dimension ERROR");
  }
}

function sameDimension(a: Vector, b: Vector): void {
  validate(a); validate(b);
  if (a.length !== b.length) throw new RangeError("Dimension ERROR");
}

export function vectorFromNumbers(values: number[]): Vector {
  if (values.length !== 2 && values.length !== 3) throw new RangeError("Dimension ERROR");
  return values.map(value => Rational.fromDecimal(String(value)));
}

export function vectorAdd(a: Vector, b: Vector): Vector {
  sameDimension(a, b);
  return a.map((value, index) => value.add(b[index]));
}

export function vectorSubtract(a: Vector, b: Vector): Vector {
  sameDimension(a, b);
  return a.map((value, index) => value.subtract(b[index]));
}

export function vectorScale(vector: Vector, scalar: Rational): Vector {
  validate(vector);
  return vector.map(value => value.multiply(scalar));
}

export function vectorDot(a: Vector, b: Vector): Rational {
  sameDimension(a, b);
  return a.reduce((sum, value, index) => sum.add(value.multiply(b[index])), new Rational(0n));
}

export function vectorCross(a: Vector, b: Vector): Vector {
  sameDimension(a, b);
  if (a.length !== 3) throw new RangeError("Dimension ERROR");
  return [
    a[1].multiply(b[2]).subtract(a[2].multiply(b[1])),
    a[2].multiply(b[0]).subtract(a[0].multiply(b[2])),
    a[0].multiply(b[1]).subtract(a[1].multiply(b[0])),
  ];
}

export function vectorMagnitude(vector: Vector): number {
  validate(vector);
  return Math.sqrt(vector.reduce((sum, value) => sum + value.toNumber() ** 2, 0));
}

export function vectorUnit(vector: Vector): number[] {
  const magnitude = vectorMagnitude(vector);
  if (magnitude === 0) throw new RangeError("Math ERROR");
  return vector.map(value => value.toNumber() / magnitude);
}

export function vectorAngle(a: Vector, b: Vector, unit: "DEG" | "RAD" = "DEG"): number {
  sameDimension(a, b);
  const denominator = vectorMagnitude(a) * vectorMagnitude(b);
  if (denominator === 0) throw new RangeError("Math ERROR");
  const cosine = Math.max(-1, Math.min(1, vectorDot(a, b).toNumber() / denominator));
  const angle = Math.acos(cosine);
  return unit === "DEG" ? angle * 180 / Math.PI : angle;
}
