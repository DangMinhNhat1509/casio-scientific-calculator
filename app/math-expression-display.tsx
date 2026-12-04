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
  const pushCursor = (key: string) => nodes.push(<mtext key={key} className="math-cursor">|</mtext>);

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
      <mfrac key={prefix + "-fraction"}>
        <mrow>{renderRange(source, numeratorStart, numeratorEnd, cursor, prefix + "-num")}</mrow>
        <mrow>{renderRange(source, denominatorStart, denominatorEnd, cursor, prefix + "-den")}</mrow>
      </mfrac>,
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
        ? <mroot key={prefix + "-cbrt-" + i}><mrow>{inner}</mrow><mn>3</mn></mroot>
        : <msqrt key={prefix + "-sqrt-" + i}><mrow>{inner}</mrow></msqrt>);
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
            <mfrac key={prefix + "-template-fraction-" + i}>
              <mrow>{renderRange(source, i + 1, close, cursor, prefix + "-template-num")}</mrow>
              <mrow>{renderRange(source, denominatorOpen + 1, denominatorClose, cursor, prefix + "-template-den")}</mrow>
            </mfrac>,
          );
          i = denominatorClose + 1;
          continue;
        }
      }
      nodes.push(<mo key={prefix + "-open-" + i}>(</mo>);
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
      const base = nodes.pop() ?? <mi key={prefix + "-empty-base"}>□</mi>;
      const exponentStart = exponentOpen === -1 ? i + 1 : exponentOpen + 1;
      const exponentStop = exponentOpen === -1 ? exponentEnd : (exponentClose === -1 ? end : exponentClose);
      nodes.push(
        <msup key={prefix + "-power-" + i}>
          <mrow>{base}</mrow>
          <mrow>{renderRange(source, exponentStart, exponentStop, cursor, prefix + "-exponent")}</mrow>
        </msup>,
      );
      i = exponentEnd;
      continue;
    }

    if (/[A-Za-z]/.test(source[i])) {
      let stop = i + 1;
      while (stop < end && /[A-Za-z]/.test(source[stop])) stop += 1;
      if (cursor > i && cursor < stop) {
        nodes.push(<mi key={prefix + "-identifier-before-" + i}>{source.slice(i, cursor)}</mi>);
        pushCursor(prefix + "-cursor-identifier-" + cursor);
        nodes.push(<mi key={prefix + "-identifier-after-" + i}>{source.slice(cursor, stop)}</mi>);
      } else {
        nodes.push(<mi key={prefix + "-identifier-" + i}>{source.slice(i, stop)}</mi>);
      }
      i = stop;
      continue;
    }

    if (/[0-9.]/.test(source[i])) {
      let stop = i + 1;
      while (stop < end && /[0-9.]/.test(source[stop])) stop += 1;
      if (cursor > i && cursor < stop) {
        nodes.push(<mn key={prefix + "-number-before-" + i}>{source.slice(i, cursor)}</mn>);
        pushCursor(prefix + "-cursor-number-" + cursor);
        nodes.push(<mn key={prefix + "-number-after-" + i}>{source.slice(cursor, stop)}</mn>);
      } else {
        nodes.push(<mn key={prefix + "-number-" + i}>{source.slice(i, stop)}</mn>);
      }
      i = stop;
      continue;
    }

    nodes.push(<mo key={prefix + "-operator-" + i}>{source[i]}</mo>);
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
    <math className={className} display="inline">
      <mrow>{renderRange(value, 0, value.length, safeCursor, "math")}</mrow>
    </math>
  );
}
