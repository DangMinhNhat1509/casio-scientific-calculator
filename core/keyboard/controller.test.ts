import { describe, expect, it } from "vitest";
import {
  INITIAL_KEYBOARD_MODIFIERS,
  hyperbolicFunctionFor,
  pressModifier,
  resolveKeyFunction,
} from "./controller";

describe("calculator keyboard modifier controller", () => {
  it("toggles SHIFT and consumes it after one ordinary key", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    expect(shifted.shift).toBe(true);
    const result = resolveKeyFunction(
      { primary: "log", shift: "10^" },
      shifted,
    );
    expect(result.value).toBe("10^");
    expect(result.modifiers).toEqual(INITIAL_KEYBOARD_MODIFIERS);
  });

  it("uses ALPHA for one key and then returns to normal", () => {
    const alpha = pressModifier("ALPHA", INITIAL_KEYBOARD_MODIFIERS);
    const result = resolveKeyFunction(
      { primary: "7", alpha: "M" },
      alpha,
    );
    expect(result.value).toBe("M");
    expect(result.modifiers).toEqual(INITIAL_KEYBOARD_MODIFIERS);
  });

  it("enters Alpha Lock with SHIFT then ALPHA", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    const locked = pressModifier("ALPHA", shifted);
    expect(locked).toEqual({ shift: false, alpha: true, alphaLock: true });
    const first = resolveKeyFunction({ primary: "7", alpha: "M" }, locked);
    const second = resolveKeyFunction({ primary: "8", alpha: "N" }, first.modifiers);
    expect(first.value).toBe("M");
    expect(second.value).toBe("N");
    expect(second.modifiers.alphaLock).toBe(true);
  });

  it("releases Alpha Lock when ALPHA is pressed again", () => {
    const locked = pressModifier("ALPHA", pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS));
    expect(pressModifier("ALPHA", locked)).toEqual(INITIAL_KEYBOARD_MODIFIERS);
  });

  it("resolves SHIFT+STO as RCL", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    expect(resolveKeyFunction({ primary: "STO", shift: "RCL" }, shifted).value).toBe("RCL");
  });
  it("resolves fraction conversion and indexed-root SHIFT functions", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    expect(resolveKeyFunction({ primary: "a b/c", shift: "d/c" }, shifted).value).toBe("d/c");
    expect(resolveKeyFunction({ primary: "x^□", shift: "x√" }, shifted).value).toBe("x√");
  });

  it("resolves additional yellow SHIFT functions", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    expect(resolveKeyFunction({ primary: "x²", shift: "x³" }, shifted).value).toBe("x³");
    expect(resolveKeyFunction({ primary: "(-)", shift: "Abs" }, shifted).value).toBe("Abs");
    expect(resolveKeyFunction({ primary: "x⁻¹", shift: "x!" }, shifted).value).toBe("x!");
  });

  it("resolves red secondary entries while preserving Alpha Lock", () => {
    const alpha = pressModifier("ALPHA", INITIAL_KEYBOARD_MODIFIERS);
    const e = resolveKeyFunction({ primary: "ln", shift: "exp", alpha: "e" }, alpha);
    expect(e.value).toBe("e");
    expect(e.modifiers).toEqual(INITIAL_KEYBOARD_MODIFIERS);

    const locked = pressModifier("ALPHA", pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS));
    const previousAnswer = resolveKeyFunction({ primary: "Ans", alpha: "PreAns" }, locked);
    expect(previousAnswer.value).toBe("PreAns");
    expect(previousAnswer.modifiers.alphaLock).toBe(true);
  });

  it("resolves hyperbolic and inverse-hyperbolic secondary functions", () => {
    expect(hyperbolicFunctionFor("sin")).toBe("sinh");
    expect(hyperbolicFunctionFor("cos")).toBe("cosh");
    expect(hyperbolicFunctionFor("tan")).toBe("tanh");
    expect(hyperbolicFunctionFor("sin", true)).toBe("asinh");
    expect(hyperbolicFunctionFor("cos", true)).toBe("acosh");
    expect(hyperbolicFunctionFor("tan", true)).toBe("atanh");
  });

  it("does not invent alternate functions when a key has no marking", () => {
    const shifted = pressModifier("SHIFT", INITIAL_KEYBOARD_MODIFIERS);
    const result = resolveKeyFunction({ primary: "4" }, shifted);
    expect(result.value).toBe("4");
    expect(result.modifiers).toEqual(INITIAL_KEYBOARD_MODIFIERS);
  });
});
