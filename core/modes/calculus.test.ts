import { describe, expect, it } from "vitest";
import { differentiate, integrate, product, summation } from "./calculus";

describe("fx-580VN X function calculations", () => {
  it("calculates numerical derivatives using a central five-point stencil", () => {
    expect(differentiate("x^3", 2)).toBeCloseTo(12, 8);
    expect(differentiate("sin(x)", 0, "RAD")).toBeCloseTo(1, 8);
    expect(differentiate("x^2+3*x", -2)).toBeCloseTo(-1, 7);
  });

  it("integrates polynomials and trigonometric functions with Gauss-Kronrod", () => {
    expect(integrate("x^2", 0, 3)).toBeCloseTo(9, 9);
    expect(integrate("sin(x)", 0, Math.PI, "RAD")).toBeCloseTo(2, 9);
    expect(integrate("1", 3, 0)).toBeCloseTo(-3, 12);
    expect(integrate("x", 2, 2)).toBe(0);
  });

  it("supports exact summation with the independent variable x", () => {
    expect(summation("x+1", 1, 5)).toBe("20");
    expect(summation("x^2", 1, 4)).toBe("30");
    expect(summation("1/x", 1, 2)).toBe("3/2");
  });

  it("supports exact product with the independent variable x", () => {
    expect(product("x+1", 1, 5)).toBe("720");
    expect(product("x", 1, 5)).toBe("120");
    expect(product("2", 0, 4)).toBe("32");
  });

  it("validates integration tolerance and summation/product ranges", () => {
    expect(() => integrate("x", 0, 1, "RAD", 1e-15)).toThrow("Data ERROR");
    expect(() => summation("x", 2, 1)).toThrow("Data ERROR");
    expect(() => summation("x", 1, 20_000)).toThrow("Data ERROR");
    expect(() => product("x", 0, 1_001)).toThrow("Data ERROR");
    expect(() => product("x", -1, 3)).toThrow("Data ERROR");
  });
});
