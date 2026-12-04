export function insertAtCursor(expression: string, cursor: number, value: string): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  return { expression: expression.slice(0, position) + value + expression.slice(position), cursor: position + value.length };
}
export function deleteBeforeCursor(expression: string, cursor: number): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position === 0) return { expression, cursor: 0 };
  return { expression: expression.slice(0, position - 1) + expression.slice(position), cursor: position - 1 };
}
export function deleteAtCursor(expression: string, cursor: number): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position >= expression.length) return { expression, cursor: position };
  return { expression: expression.slice(0, position) + expression.slice(position + 1), cursor: position };
}
export function moveCursor(expression: string, cursor: number, direction: "left" | "right" | "home" | "end"): number {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (direction === "home") return 0;
  if (direction === "end") return expression.length;
  return direction === "left" ? Math.max(0, position - 1) : Math.min(expression.length, position + 1);
}
export function insertFractionTemplate(expression: string, cursor: number) {
  const edited = insertAtCursor(expression, cursor, "()/()");
  return { expression: edited.expression, cursor: edited.cursor - 4 };
}
export function insertPowerTemplate(expression: string, cursor: number) {
  const edited = insertAtCursor(expression, cursor, "^()");
  return { expression: edited.expression, cursor: edited.cursor - 1 };
}
export function insertFunctionTemplate(expression: string, cursor: number, name: string) {
  const edited = insertAtCursor(expression, cursor, name + "()");
  return { expression: edited.expression, cursor: edited.cursor - 1 };
}
/** Inserts root(index, radicand), placing the cursor in the index field. */
export function insertNthRootTemplate(expression: string, cursor: number) {
  const edited = insertAtCursor(expression, cursor, "root(,)");
  return { expression: edited.expression, cursor: edited.cursor - 2 };
}
export function moveCursorByStructure(expression: string, cursor: number, direction: "left" | "right" | "home" | "end"): number {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (direction === "home" || direction === "end") return moveCursor(expression, position, direction);
  if (direction === "right" && expression.slice(position, position + 3) === ")/(") return position + 3;
  if (direction === "left") {
    const seam = expression.lastIndexOf(")/(", position - 1);
    if (seam >= 0) {
      const denominatorClose = expression.indexOf(")", seam + 3);
      if (denominatorClose >= position && position > seam + 3) return seam;
    }
  }
  if (direction === "right" && expression[position] === ",") {
    const rootOpen = expression.lastIndexOf("root(", position);
    const rootClose = expression.indexOf(")", position);
    if (rootOpen >= 0 && rootClose > position) return position + 1;
  }
  if (direction === "left" && expression[position - 1] === ",") {
    const rootOpen = expression.lastIndexOf("root(", position - 1);
    const rootClose = expression.indexOf(")", position - 1);
    if (rootOpen >= 0 && rootClose >= position) return position - 1;
  }
  if (direction === "right" && expression[position] === ")") return position + 1;
  if (direction === "left" && expression[position - 1] === ")") return position - 1;
  return moveCursor(expression, position, direction);
}
