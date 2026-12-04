import { describe, expect, it } from "vitest";
import {
  deleteAtCursor,
  deleteBeforeCursor,
  insertAtCursor,
  moveCursor,
  insertFractionTemplate,
  insertPowerTemplate,
  insertFunctionTemplate,
  moveCursorByStructure,
} from "./editor";

describe("calculator expression editor", () => {
  it("inserts at the cursor instead of always appending", () => {
    expect(insertAtCursor("1234", 2, "+")).toEqual({
      expression: "12+34",
      cursor: 3,
    });
  });

  it("deletes the character before the cursor", () => {
    expect(deleteBeforeCursor("12+34", 3)).toEqual({
      expression: "1234",
      cursor: 2,
    });
    expect(deleteBeforeCursor("12", 0)).toEqual({ expression: "12", cursor: 0 });
  });

  it("deletes the character at the cursor", () => {
    expect(deleteAtCursor("1234", 1)).toEqual({
      expression: "134",
      cursor: 1,
    });
    expect(deleteAtCursor("12", 2)).toEqual({ expression: "12", cursor: 2 });
  });

  it("moves within bounds and supports home/end", () => {
    expect(moveCursor("1234", 2, "left")).toBe(1);
    expect(moveCursor("1234", 2, "right")).toBe(3);
    expect(moveCursor("1234", 2, "home")).toBe(0);
    expect(moveCursor("1234", 2, "end")).toBe(4);
    expect(moveCursor("12", 0, "left")).toBe(0);
  });
});

describe("structured expression templates", () => {
  it("inserts a fraction with the cursor inside the numerator", () => {
    expect(insertFractionTemplate("2+", 2)).toEqual({ expression: "2+()/()", cursor: 3 });
  });
  it("inserts a power with the cursor inside the exponent", () => {
    expect(insertPowerTemplate("x", 1)).toEqual({ expression: "x^()", cursor: 3 });
  });
  it("inserts function parentheses with the cursor inside", () => {
    expect(insertFunctionTemplate("1+", 2, "sin")).toEqual({ expression: "1+sin()", cursor: 6 });
  });
  it("moves between fraction numerator and denominator placeholders", () => {
    const fraction = insertFractionTemplate("", 0);
    const numerator = insertAtCursor(fraction.expression, fraction.cursor, "1");
    expect(moveCursorByStructure(numerator.expression, numerator.cursor, "right")).toBe(5);
    const denominator = insertAtCursor(numerator.expression, 5, "3");
    expect(moveCursorByStructure(denominator.expression, denominator.cursor, "left")).toBe(2);
  });
  it("moves past a closing delimiter as a single structural step", () => {
    expect(moveCursorByStructure("sqrt(9)", 6, "right")).toBe(7);
    expect(moveCursorByStructure("sqrt(9)", 7, "left")).toBe(6);
  });
  it("returns from a multi-character denominator to the numerator field", () => {
    const expression = "(12)/(345)";
    expect(moveCursorByStructure(expression, 8, "left")).toBe(3);
    expect(moveCursorByStructure(expression, 7, "left")).toBe(3);
  });
  it("navigates nested fraction fields without crossing the wrong boundary", () => {
    const expression = "((1)/(2))/(3)";
    expect(moveCursorByStructure(expression, 7, "left")).toBe(3);
    expect(moveCursorByStructure(expression, 3, "right")).toBe(6);
    expect(moveCursorByStructure(expression, 12, "left")).toBe(8);
  });
  it("moves out of power and function argument fields at closing delimiters", () => {
    expect(moveCursorByStructure("x^(123)", 6, "right")).toBe(7);
    expect(moveCursorByStructure("sin(45)", 6, "right")).toBe(7);
    expect(moveCursorByStructure("sin(45)", 7, "left")).toBe(6);
  });
});
