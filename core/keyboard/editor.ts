export function insertAtCursor(
  expression: string,
  cursor: number,
  value: string,
): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  return {
    expression: expression.slice(0, position) + value + expression.slice(position),
    cursor: position + value.length,
  };
}

export function deleteBeforeCursor(
  expression: string,
  cursor: number,
): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position === 0) return { expression, cursor: 0 };
  return {
    expression: expression.slice(0, position - 1) + expression.slice(position),
    cursor: position - 1,
  };
}

export function deleteAtCursor(
  expression: string,
  cursor: number,
): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position >= expression.length) return { expression, cursor: position };
  return {
    expression: expression.slice(0, position) + expression.slice(position + 1),
    cursor: position,
  };
}

export function moveCursor(
  expression: string,
  cursor: number,
  direction: "left" | "right" | "home" | "end",
): number {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (direction === "home") return 0;
  if (direction === "end") return expression.length;
  return direction === "left"
    ? Math.max(0, position - 1)
    : Math.min(expression.length, position + 1);
}
