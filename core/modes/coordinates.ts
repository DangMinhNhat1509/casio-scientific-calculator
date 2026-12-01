import { type AngleUnit } from "../evaluate";

export type CoordinateOperation = "pol" | "rec";
export type PolarCoordinates = { radius: number; angle: number };
export type RectangularCoordinates = { x: number; y: number };
const MAX_COORDINATE = 9.999999999e99;

function validateCoordinate(value: number): void {
  if (!Number.isFinite(value) || Math.abs(value) > MAX_COORDINATE) {
    throw new RangeError("Math ERROR");
  }
}

function normalizeZero(value: number): number {
  return Math.abs(value) < 1e-14 ? 0 : value;
}

export function toPolar(x: number, y: number, angleUnit: AngleUnit = "DEG"): PolarCoordinates {
  validateCoordinate(x);
  validateCoordinate(y);
  const radius = Math.hypot(x, y);
  validateCoordinate(radius);
  let angle = Math.atan2(y, x);
  if (angleUnit === "DEG") angle *= 180 / Math.PI;
  else if (angleUnit === "GRA") angle *= 200 / Math.PI;
  return { radius, angle: normalizeZero(angle) };
}

export function toRectangular(
  radius: number,
  angle: number,
  angleUnit: AngleUnit = "DEG",
): RectangularCoordinates {
  if (!Number.isFinite(radius) || radius < 0 || radius > MAX_COORDINATE || !Number.isFinite(angle)) {
    throw new RangeError("Math ERROR");
  }
  const radians = angleUnit === "DEG" ? angle * Math.PI / 180 : angleUnit === "GRA" ? angle * Math.PI / 200 : angle;
  const x = radius * Math.cos(radians);
  const y = radius * Math.sin(radians);
  validateCoordinate(x);
  validateCoordinate(y);
  return { x: normalizeZero(x), y: normalizeZero(y) };
}
