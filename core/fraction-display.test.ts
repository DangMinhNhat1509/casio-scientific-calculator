import { describe, expect, it } from "vitest";
import { toggleFractionDecimal, toggleMixedImproper } from "./fraction-display";

describe("fx-580VN X S⇔D display toggle", () => {
  it("toggles improper fractions and mixed numbers without losing exactness", () => {
    expect(toggleMixedImproper("7/3")).toBe("2 1/3");
    expect(toggleMixedImproper("-7/3")).toBe("-2 1/3");
    expect(toggleMixedImproper("2 1/3")).toBe("7/3");
    expect(toggleMixedImproper("1/2")).toBe("1/2");
  });

  it("converts fractions to decimal", () => {
    expect(toggleFractionDecimal("1/2")).toBe("0.5");
    expect(toggleFractionDecimal("1/3")).toBe("0.333333333333");
    expect(toggleFractionDecimal("-3/4")).toBe("-0.75");
  });

  it("converts simple terminating decimals to reduced fractions", () => {
    expect(toggleFractionDecimal("0.5")).toBe("1/2");
    expect(toggleFractionDecimal("0.125")).toBe("1/8");
    expect(toggleFractionDecimal("2.75")).toBe("11/4");
    expect(toggleFractionDecimal("1e-3")).toBe("1/1000");
  });

  it("leaves long decimal approximations and nonnumeric display results unchanged", () => {
    expect(toggleFractionDecimal("0.3333333333")).toBe("0.3333333333");
    expect(toggleFractionDecimal("2 R 1")).toBe("2 R 1");
    expect(toggleFractionDecimal("Math ERROR")).toBe("Math ERROR");
    expect(toggleFractionDecimal("5")).toBe("5");
  });
});
