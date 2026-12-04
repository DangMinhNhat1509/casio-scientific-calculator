import type { ReactNode } from "react";

function matchingParen(source: string, open: number, end: number): number {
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

function topLevelSlash(source: string, start: number, end: number): number {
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

function renderRange(
  source: string,
  start: number,
  end: number,
  cursor: number,
  prefix: string,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pushCursor = (key: string) => nodes.push(<span key={key} className="math-cursor">|</span>);

  const slash = topLevelSlash(source, start, end);
  if (slash !== -1) {
    let numeratorStart = start;
    let numeratorEnd = slash;
    let denominatorStart = slash + 1;
    let denominatorEnd = end;
    if (source[numeratorStart] === "(" && matchingParen(source, numeratorStart, slash) === slash - 1) {
      numeratorStart += 1;
      numeratorEnd -= 1;
    }
    if (source[denominatorStart] === "(" && matchingParen(source, denominatorStart, end) === end - 1) {
      denominatorStart += 1;
      denominatorEnd -= 1;
    }
    return [
      <span key={prefix + "-fraction"} className="math-fraction">
        <span className="math-row">{renderRange(source, numeratorStart, numeratorEnd, cursor, prefix + "-num")}</span>
        <span className="math-row">{renderRange(source, denominatorStart, denominatorEnd, cursor, prefix + "-den")}</span>
      </span>,
    ];
  }

  for (let i = start; i < end;) {
    if (cursor === i) pushCursor(prefix + "-cursor-" + i);

    if (source.startsWith("sqrt(", i) || source.startsWith("cbrt(", i)) {
      const isCube = source.startsWith("cbrt(", i);
      const nameLength = isCube ? 5 : 5;
      const open = i + nameLength - 1;
      const close = matchingParen(source, open, end);
      const innerEnd = close === -1 ? end : close;
      const inner = renderRange(source, open + 1, innerEnd, cursor, prefix + "-root");
      nodes.push(isCube
        ? <span key={prefix + "-cbrt-" + i} className="math-cube-root"><span className="math-root-sign">∛</span><span className="math-root-content">{inner}</span></span>
        : <span key={prefix + "-sqrt-" + i} className="math-square-root"><span className="math-root-sign">√</span><span className="math-root-content">{inner}</span></span>);
      i = close === -1 ? end : close + 1;
      continue;
    }

    if (source[i] === "(") {
      const close = matchingParen(source, i, end);
      if (close !== -1 && source[close + 1] === "/" && source[close + 2] === "(") {
        const denominatorOpen = close + 2;
        const denominatorClose = matchingParen(source, denominatorOpen, end);
        if (denominatorClose !== -1) {
          nodes.push(
            <span key={prefix + "-template-fraction-" + i} className="math-fraction">
              <span className="math-row">{renderRange(source, i + 1, close, cursor, prefix + "-template-num")}</span>
              <span className="math-row">{renderRange(source, denominatorOpen + 1, denominatorClose, cursor, prefix + "-template-den")}</span>
            </span>,
          );
          i = denominatorClose + 1;
          continue;
        }
      }
      nodes.push(<span key={prefix + "-open-" + i} className="math-operator">(</span>);
      i += 1;
      continue;
    }

    if (source[i] === "^") {
      const exponentOpen = source[i + 1] === "(" ? i + 1 : -1;
      const exponentClose = exponentOpen === -1 ? -1 : matchingParen(source, exponentOpen, end);
      let exponentEnd = i + 1;
      if (exponentOpen !== -1) exponentEnd = exponentClose === -1 ? end : exponentClose + 1;
      else {
        while (exponentEnd < end && /[0-9A-Za-z.+-]/.test(source[exponentEnd])) exponentEnd += 1;
      }
      const base = nodes.pop() ?? <span key={prefix + "-empty-base"} className="math-identifier">□</span>;
      const exponentStart = exponentOpen === -1 ? i + 1 : exponentOpen + 1;
      const exponentStop = exponentOpen === -1 ? exponentEnd : (exponentClose === -1 ? end : exponentClose);
      nodes.push(
        <span key={prefix + "-power-" + i} className="math-power">
          <span className="math-base">{base}</span>
          <sup>{renderRange(source, exponentStart, exponentStop, cursor, prefix + "-exponent")}</sup>
        </span>,
      );
      i = exponentEnd;
      continue;
    }

    if (/[A-Za-z]/.test(source[i])) {
      let stop = i + 1;
      while (stop < end && /[A-Za-z]/.test(source[stop])) stop += 1;
      if (cursor > i && cursor < stop) {
        nodes.push(<span key={prefix + "-identifier-before-" + i} className="math-identifier">{source.slice(i, cursor)}</span>);
        pushCursor(prefix + "-cursor-identifier-" + cursor);
        nodes.push(<span key={prefix + "-identifier-after-" + i} className="math-identifier">{source.slice(cursor, stop)}</span>);
      } else {
        nodes.push(<span key={prefix + "-identifier-" + i} className="math-identifier">{source.slice(i, stop)}</span>);
      }
      i = stop;
      continue;
    }

    if (/[0-9.]/.test(source[i])) {
      let stop = i + 1;
      while (stop < end && /[0-9.]/.test(source[stop])) stop += 1;
      if (cursor > i && cursor < stop) {
        nodes.push(<span key={prefix + "-number-before-" + i} className="math-number">{source.slice(i, cursor)}</span>);
        pushCursor(prefix + "-cursor-number-" + cursor);
        nodes.push(<span key={prefix + "-number-after-" + i} className="math-number">{source.slice(cursor, stop)}</span>);
      } else {
        nodes.push(<span key={prefix + "-number-" + i} className="math-number">{source.slice(i, stop)}</span>);
      }
      i = stop;
      continue;
    }

    nodes.push(<span key={prefix + "-operator-" + i} className="math-operator">{source[i]}</span>);
    i += 1;
  }

  if (cursor === end) pushCursor(prefix + "-cursor-end");
  return nodes;
}

export default function MathExpressionDisplay({
  value,
  cursor = -1,
  className = "",
}: {
  value: string;
  cursor?: number;
  className?: string;
}) {
  const safeCursor = cursor < 0 ? -1 : Math.max(0, Math.min(cursor, value.length));
  return (
    <span className={"math-display " + className}>
      <span className="math-row">{renderRange(value, 0, value.length, safeCursor, "math")}</span>
    </span>
  );
}
