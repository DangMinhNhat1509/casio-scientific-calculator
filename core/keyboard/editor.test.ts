import { describe, expect, it } from "vitest";
import {
  deleteAtCursor,
  deleteBeforeCursor,
  insertAtCursor,
  moveCursor,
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
