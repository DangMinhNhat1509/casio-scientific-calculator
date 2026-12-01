import type { AngleUnit } from "../evaluate";

export type ComplexNumber = Readonly<{ re: number; im: number }>;
const finite = (value: number): number => {
  if (!Number.isFinite(value)) throw new RangeError("Math ERROR");
  return Object.is(value, -0) ? 0 : value;
};
export const complex = (re = 0, im = 0): ComplexNumber => ({ re: finite(re), im: finite(im) });
export const complexAdd = (a: ComplexNumber, b: ComplexNumber) => complex(a.re + b.re, a.im + b.im);
export const complexSubtract = (a: ComplexNumber, b: ComplexNumber) => complex(a.re - b.re, a.im - b.im);
export const complexMultiply = (a: ComplexNumber, b: ComplexNumber) =>
  complex(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export function complexDivide(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const denominator = b.re * b.re + b.im * b.im;
  if (denominator === 0) throw new RangeError("Math ERROR");
  return complex((a.re * b.re + a.im * b.im) / denominator, (a.im * b.re - a.re * b.im) / denominator);
}
export const complexConjugate = (value: ComplexNumber) => complex(value.re, -value.im);
export const complexMagnitude = (value: ComplexNumber) => Math.hypot(value.re, value.im);
export const complexArgument = (value: ComplexNumber, unit: AngleUnit = "RAD") => {
  const angle = Math.atan2(value.im, value.re);
  return unit === "DEG" ? angle * 180 / Math.PI : unit === "GRA" ? angle * 200 / Math.PI : angle;
};
export function complexSqrt(value: ComplexNumber): ComplexNumber {
  const magnitude = complexMagnitude(value);
  const re = Math.sqrt(Math.max(0, (magnitude + value.re) / 2));
  const im = Math.sign(value.im || 1) * Math.sqrt(Math.max(0, (magnitude - value.re) / 2));
  return complex(re, im);
}
export const complexExp = (value: ComplexNumber) => {
  const scale = Math.exp(value.re);
  return complex(scale * Math.cos(value.im), scale * Math.sin(value.im));
};
export function complexLog(value: ComplexNumber): ComplexNumber {
  if (value.re === 0 && value.im === 0) throw new RangeError("Math ERROR");
  return complex(Math.log(complexMagnitude(value)), Math.atan2(value.im, value.re));
}
export function complexPower(base: ComplexNumber, exponent: ComplexNumber): ComplexNumber {
  return complexExp(complexMultiply(exponent, complexLog(base)));
}
export function formatComplex(value: ComplexNumber, digits = 12): string {
  const fmt = (n: number) => String(Number(finite(n).toPrecision(digits)));
  if (value.im === 0) return fmt(value.re);
  const imaginary = Math.abs(value.im) === 1 ? "i" : fmt(Math.abs(value.im)) + "i";
  if (value.re === 0) return value.im < 0 ? "-" + imaginary : imaginary;
  return fmt(value.re) + (value.im < 0 ? " - " : " + ") + imaginary;
}
