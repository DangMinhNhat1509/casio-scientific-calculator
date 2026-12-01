export type NumberFormatMode = "NORM1" | "NORM2" | "FIX" | "SCI";
export type NumberFormatSettings = { mode: NumberFormatMode; digits: number };

export const DEFAULT_NUMBER_FORMAT: NumberFormatSettings = { mode: "NORM2", digits: 2 };

export function formatNumberDisplay(value: string, settings: NumberFormatSettings): string {
  if (/^[+-]?\d+\/\d+$/.test(value.trim())) return value;
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  const digits = Math.max(0, Math.min(9, Math.trunc(settings.digits)));
  if (settings.mode === "FIX") return number.toFixed(digits);
  if (settings.mode === "SCI") return number.toExponential(digits);
  if (number === 0) return "0";
  const absolute = Math.abs(number);
  const threshold = settings.mode === "NORM1" ? 1e-2 : 1e-9;
  if (absolute < threshold || absolute >= 1e10) return number.toExponential(9);
  return Number(number.toPrecision(12)).toString();
}
