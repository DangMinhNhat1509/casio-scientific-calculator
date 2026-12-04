import { describe, expect, it } from "vitest";
import { formatResultForDisplay, isDisplayMode } from "./display-mode";

describe("calculator input/output display modes", () => {
  it("recognizes all four Casio input/output combinations", () => {
    expect(["MATH", "MATH_DECIMAL", "LINE", "LINE_DECIMAL"].every(isDisplayMode)).toBe(true);
    expect(isDisplayMode("OTHER")).toBe(false);
  });

  it("preserves exact fractions in MathO and LineO", () => {
    expect(formatResultForDisplay("1/3", "MATH")).toBe("1/3");
    expect(formatResultForDisplay("1/3", "LINE")).toBe("1/3");
  });

  it("converts rational results for DecimalO modes only", () => {
    expect(formatResultForDisplay("1/2", "MATH_DECIMAL")).toBe("0.5");
    expect(formatResultForDisplay("1/2", "LINE_DECIMAL")).toBe("0.5");
  });

  it("does not alter non-fraction or division-by-zero output", () => {
    expect(formatResultForDisplay("2.5", "MATH_DECIMAL")).toBe("2.5");
    expect(formatResultForDisplay("1/0", "LINE_DECIMAL")).toBe("1/0");
  });
});
