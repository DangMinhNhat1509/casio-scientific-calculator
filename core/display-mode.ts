import { formatResult } from "./evaluate";

export type DisplayMode = "MATH" | "MATH_DECIMAL" | "LINE" | "LINE_DECIMAL";
export const DEFAULT_DISPLAY_MODE: DisplayMode = "MATH";

export const DISPLAY_MODES: { value: DisplayMode; label: string; description: string }[] = [
  { value: "MATH", label: "MathI/MathO", description: "Nhập và xuất phân số, lũy thừa, căn theo dạng tự nhiên." },
  { value: "MATH_DECIMAL", label: "MathI/DecimalO", description: "Nhập dạng tự nhiên, xuất kết quả thập phân." },
  { value: "LINE", label: "LineI/LineO", description: "Nhập và xuất biểu thức trên một dòng." },
  { value: "LINE_DECIMAL", label: "LineI/DecimalO", description: "Nhập một dòng, xuất kết quả thập phân." },
];

export function isDisplayMode(value: unknown): value is DisplayMode {
  return value === "MATH" || value === "MATH_DECIMAL" || value === "LINE" || value === "LINE_DECIMAL";
}

export function formatResultForDisplay(value: string, mode: DisplayMode): string {
  if (!mode.endsWith("_DECIMAL")) return value;
  const fraction = value.trim().match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (!fraction) return value;
  const denominator = Number(fraction[2]);
  if (denominator === 0) return value;
  const decimal = Number(fraction[1]) / denominator;
  return Number.isFinite(decimal) ? formatResult(decimal) : value;
}
