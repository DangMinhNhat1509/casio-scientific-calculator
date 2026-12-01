import { describe, expect, it } from "vitest";
import { evaluateExactArithmetic, parseExpression } from "./exact-arithmetic";

describe("exact arithmetic parser and AST evaluator", () => {
  it("preserves fractions through addition", () => {
    expect(evaluateExactArithmetic("1/3+1/3").toFractionString()).toBe("2/3");
  });
  it("parses decimal literals as exact rationals", () => {
    expect(evaluateExactArithmetic("0.1+0.2").toFractionString()).toBe("3/10");
  });
  it("respects multiplication precedence and parentheses", () => {
    expect(evaluateExactArithmetic("2+3*4").toFractionString()).toBe("14");
    expect(evaluateExactArithmetic("(2+3)*4").toFractionString()).toBe("20");
  });
  it("applies unary minus after exponentiation", () => {
    expect(evaluateExactArithmetic("-2^2").toFractionString()).toBe("-4");
    expect(evaluateExactArithmetic("(-2)^2").toFractionString()).toBe("4");
  });
  it("supports negative and right-associative integer powers", () => {
    expect(evaluateExactArithmetic("2^-3").toFractionString()).toBe("1/8");
    expect(evaluateExactArithmetic("2^3^2").toFractionString()).toBe("512");
  });
  it("supports implicit multiplication and factorial", () => {
    expect(evaluateExactArithmetic("2(3+4)").toFractionString()).toBe("14");
    expect(evaluateExactArithmetic("5!").toFractionString()).toBe("120");
  });
  it("evaluates exact square roots and absolute values", () => {
    expect(evaluateExactArithmetic("sqrt(81/16)").toFractionString()).toBe("9/4");
    expect(evaluateExactArithmetic("abs(-3/2)").toFractionString()).toBe("3/2");
  });
  it("evaluates percentages exactly as postfix division by 100", () => {
    expect(evaluateExactArithmetic("2%").toFractionString()).toBe("1/50");
    expect(evaluateExactArithmetic("150*20%").toFractionString()).toBe("30");
    expect(evaluateExactArithmetic("660/880%").toFractionString()).toBe("75");
    expect(evaluateExactArithmetic("2500+2500*15%").toFractionString()).toBe("2875");
    expect(evaluateExactArithmetic("-20%").toFractionString()).toBe("-1/5");
  });
  it("enforces the fx-580VN X factorial limit", () => {
    expect(() => evaluateExactArithmetic("70!")).toThrow("Math ERROR");
    expect(evaluateExactArithmetic("69!").numerator.toString()).toBe("171122452428141311372468338881272839092270544893520369393648040923257279754140647424000000000000000");
  });
  it("rejects exact square-root inputs outside the calculator range", () => {
    expect(() => evaluateExactArithmetic("sqrt(1e100)")).toThrow("Math ERROR");
  });
  it("evaluates permutations and combinations exactly", () => {
    expect(evaluateExactArithmetic("nPr(10,3)").toFractionString()).toBe("720");
    expect(evaluateExactArithmetic("nCr(10,3)").toFractionString()).toBe("120");
  });
  it("rejects invalid combination arguments", () => {
    expect(() => evaluateExactArithmetic("nCr(5,7)")).toThrow("Math ERROR");
  });
  it("exposes an AST rather than evaluating source code", () => {
    expect(parseExpression("1+2").type).toBe("binary");
  });
  it("rejects invalid expressions and invalid factorials", () => {
    expect(() => evaluateExactArithmetic("1/0")).toThrow("Division by zero");
    expect(() => evaluateExactArithmetic("2.5!")).toThrow("Math ERROR");
    expect(() => evaluateExactArithmetic("1+")).toThrow("Syntax ERROR");
  });
});
