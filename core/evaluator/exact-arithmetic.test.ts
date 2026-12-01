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
  it("exposes an AST rather than evaluating source code", () => {
    expect(parseExpression("1+2").type).toBe("binary");
  });
  it("rejects invalid expressions and invalid factorials", () => {
    expect(() => evaluateExactArithmetic("1/0")).toThrow("Division by zero");
    expect(() => evaluateExactArithmetic("2.5!")).toThrow("Math ERROR");
    expect(() => evaluateExactArithmetic("1+")).toThrow("Syntax ERROR");
  });
});
