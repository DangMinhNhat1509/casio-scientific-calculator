import type { ReactNode } from "react";

import { matchingParenthesis, topLevelSlash } from "@/core/display/math-display";

function renderRange(
  source: string,
  start: number,
  end: number,
  cursor: number,
  prefix: string,
  cursorState: { inserted: boolean },
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pushCursor = (key: string) => {
    if (cursorState.inserted) return;
    cursorState.inserted = true;
    nodes.push(<span key={key} className="math-cursor" aria-hidden="true" />);
  };

  const slash = topLevelSlash(source, start, end);
  if (slash !== -1) {
    let numeratorStart = start;
    let numeratorEnd = slash;
    let denominatorStart = slash + 1;
    let denominatorEnd = end;
    if (source[numeratorStart] === "(" && matchingParenthesis(source, numeratorStart, slash) === slash - 1) {
      numeratorStart += 1;
      numeratorEnd -= 1;
    }
    if (source[denominatorStart] === "(" && matchingParenthesis(source, denominatorStart, end) === end - 1) {
      denominatorStart += 1;
      denominatorEnd -= 1;
    }
    return [
      <span key={prefix + "-fraction"} className="math-fraction">
        <span className="math-row">{renderRange(source, numeratorStart, numeratorEnd, cursor, prefix + "-num", cursorState)}</span>
        <span className="math-row">{renderRange(source, denominatorStart, denominatorEnd, cursor, prefix + "-den", cursorState)}</span>
      </span>,
    ];
  }

  for (let i = start; i < end;) {
    if (cursor === i && source[i] !== "^") pushCursor(prefix + "-cursor-" + i);

    if (source.startsWith("root(", i)) {
      const open = i + 4;
      const close = matchingParenthesis(source, open, end);
      const comma = source.indexOf(",", open + 1);
      if (close !== -1 && comma !== -1 && comma < close) {
        nodes.push(
          <span key={prefix + "-nth-root-" + i} className="math-nth-root">
            <span className="math-root-index">{renderRange(source, open + 1, comma, cursor, prefix + "-root-index", cursorState)}</span>
            <span className="math-root-sign">√</span>
            <span className="math-root-content">{renderRange(source, comma + 1, close, cursor, prefix + "-root-value", cursorState)}</span>
          </span>,
        );
        i = close + 1;
        continue;
      }
    }

    if (source.startsWith("sqrt(", i) || source.startsWith("cbrt(", i)) {
      const isCube = source.startsWith("cbrt(", i);
      const nameLength = isCube ? 5 : 5;
      const open = i + nameLength - 1;
      const close = matchingParenthesis(source, open, end);
      const innerEnd = close === -1 ? end : close;
      const inner = renderRange(source, open + 1, innerEnd, cursor, prefix + "-root", cursorState);
      nodes.push(isCube
        ? <span key={prefix + "-cbrt-" + i} className="math-cube-root"><span className="math-root-sign">∛</span><span className="math-root-content">{inner}</span></span>
        : <span key={prefix + "-sqrt-" + i} className="math-square-root"><span className="math-root-sign">√</span><span className="math-root-content">{inner}</span></span>);
      i = close === -1 ? end : close + 1;
      continue;
    }

    if (source[i] === "(") {
      const close = matchingParenthesis(source, i, end);
      if (close !== -1 && source[close + 1] === "/" && source[close + 2] === "(") {
        const denominatorOpen = close + 2;
        const denominatorClose = matchingParenthesis(source, denominatorOpen, end);
        if (denominatorClose !== -1) {
          nodes.push(
            <span key={prefix + "-template-fraction-" + i} className="math-fraction">
              <span className="math-row">{renderRange(source, i + 1, close, cursor, prefix + "-template-num", cursorState)}</span>
              <span className="math-row">{renderRange(source, denominatorOpen + 1, denominatorClose, cursor, prefix + "-template-den", cursorState)}</span>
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
      const exponentClose = exponentOpen === -1 ? -1 : matchingParenthesis(source, exponentOpen, end);
      let exponentEnd = i + 1;
      if (exponentOpen !== -1) exponentEnd = exponentClose === -1 ? end : exponentClose + 1;
      else {
        while (exponentEnd < end && /[0-9A-Za-z.+-]/.test(source[exponentEnd])) exponentEnd += 1;
      }
      const base = nodes.pop() ?? <span key={prefix + "-empty-base"} className="math-identifier">□</span>;
      if (cursor === i) pushCursor(prefix + "-cursor-power-" + i);
      const exponentStart = exponentOpen === -1 ? i + 1 : exponentOpen + 1;
      const exponentStop = exponentOpen === -1 ? exponentEnd : (exponentClose === -1 ? end : exponentClose);
      nodes.push(
        <span key={prefix + "-power-" + i} className="math-power">
          <span className="math-base">{base}</span>
          <sup>{renderRange(source, exponentStart, exponentStop, cursor, prefix + "-exponent", cursorState)}</sup>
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
  linear = false,
}: {
  value: string;
  cursor?: number;
  className?: string;
  linear?: boolean;
}) {
  const safeCursor = cursor < 0 ? -1 : Math.max(0, Math.min(cursor, value.length));
  if (linear) {
    return (
      <span className={"math-display " + className}>
        {safeCursor < 0 ? value : value.slice(0, safeCursor)}
        {safeCursor >= 0 && <span className="math-cursor" aria-hidden="true" />}
        {safeCursor < 0 ? "" : value.slice(safeCursor)}
      </span>
    );
  }
  return (
    <span className={"math-display " + className}>
      <span className="math-row">{renderRange(value, 0, value.length, safeCursor, "math", { inserted: false })}</span>
    </span>
  );
}
