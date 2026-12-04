export type CalculatorModeKeyHint = { key: string; function: string };

export const COMPLEX_KEY_HINTS: CalculatorModeKeyHint[] = [
  { key: "ENG", function: "i · Đơn vị ảo" },
  { key: ")", function: "∠ · Góc trong tọa độ cực" },
  { key: "OPTN", function: "Conjg · Abs · Arg · ReP · ImP" },
];

export const BASE_N_KEY_HINTS: CalculatorModeKeyHint[] = [
  { key: "x²", function: "DEC · Hệ thập phân" },
  { key: "x^□", function: "HEX · Hệ thập lục phân" },
  { key: "log", function: "BIN · Hệ nhị phân" },
  { key: "ln", function: "OCT · Hệ bát phân" },
  { key: "A–F", function: "Chữ số hệ HEX" },
  { key: "OPTN", function: "Neg · Not · AND · OR · XOR · XNOR" },
];

export function getModeKeyHints(mode: "Complex" | "Base-N"): CalculatorModeKeyHint[] {
  return mode === "Complex" ? COMPLEX_KEY_HINTS : BASE_N_KEY_HINTS;
}
