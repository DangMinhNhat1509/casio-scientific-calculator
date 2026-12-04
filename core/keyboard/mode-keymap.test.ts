import { describe, expect, it } from "vitest";
import { getModeKeyHints } from "./mode-keymap";

describe("mode-specific calculator key hints", () => {
  it("documents the Complex mode key functions", () => {
    const hints = getModeKeyHints("Complex");
    expect(hints).toContainEqual({ key: "ENG", function: "i · Đơn vị ảo" });
    expect(hints.some(item => item.function.includes("Conjg") && item.function.includes("Arg"))).toBe(true);
  });

  it("documents Base-N radix and bitwise key functions", () => {
    const hints = getModeKeyHints("Base-N");
    expect(hints.map(item => item.key)).toContain("x²");
    expect(hints.some(item => item.function.includes("BIN"))).toBe(true);
    expect(hints.some(item => item.function.includes("OCT"))).toBe(true);
    expect(hints.some(item => item.function.includes("XNOR"))).toBe(true);
  });
});
