import { describe, expect, it } from "vitest";
import { matchingParenthesis, topLevelSlash } from "./math-display";

describe("structured math display parsing", () => {
  it("matches nested parentheses", () => {
    expect(matchingParenthesis("sqrt(1+(2))", 4)).toBe(10);
  });

  it("detects a simple top-level fraction", () => {
    expect(topLevelSlash("7/3")).toBe(1);
    expect(topLevelSlash("(12)/(5)")).toBe(4);
  });

  it("does not turn a compound addition into one large fraction", () => {
    expect(topLevelSlash("1+2/3")).toBe(-1);
  });

  it("ignores division operators nested in parentheses", () => {
    expect(topLevelSlash("(1/2)+3")).toBe(-1);
  });
});
