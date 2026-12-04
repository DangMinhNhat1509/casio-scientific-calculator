export function insertAtCursor(expression: string, cursor: number, value: string): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  return { expression: expression.slice(0, position) + value + expression.slice(position), cursor: position + value.length };
}

function removeEmptyStructuredTemplate(expression: string, position: number): { expression: string; cursor: number } | null {
  for (let start = Math.max(0, position - 7); start <= position; start += 1) {
    if (expression.slice(start, start + 5) === "()/()" && [start, start + 1, start + 3, start + 4].includes(position)) {
      return { expression: expression.slice(0, start) + expression.slice(start + 5), cursor: start };
    }
    if (expression.slice(start, start + 7) === "root(,)" && [start, start + 5, start + 6].includes(position)) {
      return { expression: expression.slice(0, start) + expression.slice(start + 7), cursor: start };
    }
  }
  return null;
}

export function deleteBeforeCursor(expression: string, cursor: number): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position === 0) return { expression, cursor: 0 };
  const emptyTemplate = removeEmptyStructuredTemplate(expression, position);
  if (emptyTemplate) return emptyTemplate;
  if (expression[position - 1] === "(" && expression[position] === ")") {
    return { expression: expression.slice(0, position - 1) + expression.slice(position + 1), cursor: position - 1 };
  }
  return { expression: expression.slice(0, position - 1) + expression.slice(position), cursor: position - 1 };
}

export function deleteAtCursor(expression: string, cursor: number): { expression: string; cursor: number } {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (position >= expression.length) return { expression, cursor: position };
  const emptyTemplate = removeEmptyStructuredTemplate(expression, position);
  if (emptyTemplate) return emptyTemplate;
  if (expression[position] === "(" && expression[position + 1] === ")") {
    return { expression: expression.slice(0, position) + expression.slice(position + 2), cursor: position };
  }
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

/** Inserts an indexed root and positions the cursor in its index field. */
export function insertNthRootTemplate(expression: string, cursor: number) {
  const edited = insertAtCursor(expression, cursor, "root(,)");
  return { expression: edited.expression, cursor: edited.cursor - 4 };
}

export function moveCursorByStructure(expression: string, cursor: number, direction: "left" | "right" | "home" | "end"): number {
  const position = Math.max(0, Math.min(cursor, expression.length));
  if (direction === "home" || direction === "end") return moveCursor(expression, position, direction);
  if (direction === "right") {
    if (expression.slice(position, position + 3) === ")/(") return position + 3;
    if (expression[position] === ")") return position + 1;
    return moveCursor(expression, position, direction);
  }
  const seam = expression.lastIndexOf(")/(", position - 1);
  if (seam >= 0 && position > seam + 3) {
    const denominatorClose = expression.indexOf(")", seam + 3);
    if (denominatorClose >= position) return seam;
  }
  if (expression[position - 1] === ")") return position - 1;
  return moveCursor(expression, position, direction);
}
