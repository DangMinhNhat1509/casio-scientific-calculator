export type SexagesimalValue = {
  sign: -1 | 1;
  degrees: number;
  minutes: number;
  seconds: number;
};

export const MAX_SEXAGESIMAL_VALUE = 9_999_999 + 59 / 60 + 59 / 3600;

export function toSexagesimal(decimalDegrees: number): SexagesimalValue {
  if (!Number.isFinite(decimalDegrees) || Math.abs(decimalDegrees) > MAX_SEXAGESIMAL_VALUE) {
    throw new RangeError("Math ERROR");
  }
  const sign: -1 | 1 = decimalDegrees < 0 || Object.is(decimalDegrees, -0) ? -1 : 1;
  let totalHundredths = Math.round(Math.abs(decimalDegrees) * 360_000);
  let degrees = Math.floor(totalHundredths / 360_000);
  totalHundredths -= degrees * 360_000;
  let minutes = Math.floor(totalHundredths / 6_000);
  totalHundredths -= minutes * 6_000;
  let seconds = totalHundredths / 100;
  if (seconds >= 60) { seconds = 0; minutes++; }
  if (minutes >= 60) { minutes = 0; degrees++; }
  return { sign, degrees, minutes, seconds };
}

export function fromSexagesimal(
  degrees: number,
  minutes: number,
  seconds: number,
): number {
  if (![degrees, minutes, seconds].every(Number.isFinite) ||
    minutes < 0 || minutes >= 60 || seconds < 0 || seconds >= 60 ||
    Math.abs(degrees) > 9_999_999) {
    throw new RangeError("Math ERROR");
  }
  const sign = degrees < 0 || Object.is(degrees, -0) ? -1 : 1;
  const value = sign * (Math.abs(degrees) + minutes / 60 + seconds / 3600);
  if (Math.abs(value) > MAX_SEXAGESIMAL_VALUE) throw new RangeError("Math ERROR");
  return Object.is(value, -0) ? 0 : value;
}

export function formatSexagesimal(value: SexagesimalValue): string {
  const prefix = value.sign < 0 ? "−" : "";
  return `${prefix}${value.degrees}° ${String(value.minutes).padStart(2, "0")}′ ${value.seconds.toFixed(2).padStart(5, "0")}″`;
}
