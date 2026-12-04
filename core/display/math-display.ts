export function matchingParenthesis(source: string, open: number, end = source.length): number {
  let depth = 0;
  for (let i = open; i < end; i += 1) {
    if (source[i] === "(") depth += 1;
    if (source[i] === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function topLevelSlash(source: string, start = 0, end = source.length): number {
  let depth = 0;
  let found = -1;
  for (let i = start; i < end; i += 1) {
    if (source[i] === "(") depth += 1;
    else if (source[i] === ")") depth -= 1;
    else if (source[i] === "/" && depth === 0) {
      if (found !== -1) return -1;
      found = i;
    } else if ((source[i] === "+" || source[i] === "-") && depth === 0 && i > start) {
      return -1;
    }
  }
  return found;
}
