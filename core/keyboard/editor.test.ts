import { describe, expect, it } from "vitest";
import {
  deleteAtCursor,
  deleteBeforeCursor,
  insertAtCursor,
  moveCursor,
  insertFractionTemplate,
  insertPowerTemplate,
  insertFunctionTemplate,
  insertNthRootTemplate,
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
  it("inserts an indexed-root template with the cursor in the index", () => {
    expect(insertNthRootTemplate("2+", 2)).toEqual({
      expression: "2+root(,)",
      cursor: 7,
    });
  });

  it("moves between indexed-root index and radicand fields", () => {
    const root = insertNthRootTemplate("", 0);
    const withIndex = insertAtCursor(root.expression, root.cursor, "3");
    expect(moveCursorByStructure(withIndex.expression, withIndex.cursor, "right")).toBe(7);
    expect(moveCursorByStructure(withIndex.expression, 7, "left")).toBe(6);
  });

  it("keeps structural navigation safe for nested templates", () => {
    const expression = "root(3,root(2,16))";
    expect(moveCursorByStructure(expression, 6, "right")).toBe(7);
    expect(moveCursorByStructure(expression, expression.length, "right")).toBe(expression.length);
    expect(moveCursorByStructure(expression, 0, "left")).toBe(0);
  });
});
