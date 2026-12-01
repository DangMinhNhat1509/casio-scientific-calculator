import { describe, expect, it } from "vitest";
import {
  complex, complexAdd, complexArgument, complexConjugate, complexDivide,
  complexExp, complexLog, complexMagnitude, complexMultiply, complexPower,
  complexSqrt, complexSubtract, formatComplex,
} from "./complex";

describe("fx-580VN X complex arithmetic engine", () => {
  it("adds, subtracts and multiplies complex values", () => {
    const a = complex(2, 3), b = complex(1, -4);
    expect(complexAdd(a, b)).toEqual(complex(3, -1));
    expect(complexSubtract(a, b)).toEqual(complex(1, 7));
    expect(complexMultiply(a, b)).toEqual(complex(14, -5));
  });
  it("divides and rejects division by zero", () => {
    expect(complexDivide(complex(1, 1), complex(1, -1))).toEqual(complex(0, 1));
    expect(() => complexDivide(complex(1), complex())).toThrow("Math ERROR");
  });
  it("calculates conjugate, magnitude and argument", () => {
    expect(complexConjugate(complex(3, 4))).toEqual(complex(3, -4));
    expect(complexMagnitude(complex(3, 4))).toBe(5);
    expect(complexArgument(complex(0, 1), "DEG")).toBe(90);
    expect(complexArgument(complex(0, 1), "GRA")).toBe(100);
  });
  it("calculates complex roots, exponential and logarithm", () => {
    expect(complexSqrt(complex(-4))).toEqual(complex(0, 2));
    const roundTrip = complexExp(complexLog(complex(2, 3)));
    expect(roundTrip.re).toBeCloseTo(2);
    expect(roundTrip.im).toBeCloseTo(3);
  });
  it("supports complex powers and formatted output", () => {
    const powered = complexPower(complex(1, 1), complex(2));
    expect(powered.re).toBeCloseTo(0);
    expect(powered.im).toBeCloseTo(2);
    expect(formatComplex(complex(3, -1))).toBe("3 - i");
  });
});
