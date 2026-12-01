"use client";

import { useState } from "react";
import { type AngleUnit, formatResult } from "@/core/evaluate";
import { solveFunction } from "@/core/modes/equation";

function parseNumericInput(value: string): number {
  const parts = value.split("/");
  const parsed = parts.length === 2 ? Number(parts[0]) / Number(parts[1]) : Number(value);
  if (!Number.isFinite(parsed)) throw new RangeError("Data ERROR");
  return parsed;
}

export default function SolvePanel({
  expression,
  angleUnit,
  initialGuess,
  onClose,
  onSolved,
}: {
  expression: string;
  angleUnit: AngleUnit;
  initialGuess: string;
  onClose: () => void;
  onSolved: (root: number, display: string) => void;
}) {
  const [guess, setGuess] = useState(() => { try { return initialGuess && parseNumericInput(initialGuess) !== 0 ? initialGuess : "1"; } catch { return "1"; } });
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [rootValue, setRootValue] = useState<number | null>(null);

  function calculate() {
    try {
      if (!expression.trim() || !guess.trim()) {
        throw new RangeError("Data ERROR");
      }
      const solved = solveFunction(expression, parseNumericInput(guess), angleUnit);
      const display = formatResult(solved.root);
      setRootValue(solved.root);
      setResult(`x = ${display} · f(x) = ${formatResult(solved.value)} · ${solved.iterations} vòng lặp`);
      setError("");
    } catch (cause) {
      setRootValue(null);
      setResult("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <div className="solve-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="solve-panel" role="dialog" aria-modal="true" aria-labelledby="solve-panel-title" onClick={event => event.stopPropagation()}>
      <header className="solve-panel-header"><div><span className="eyebrow">CALCULATE · SOLVE</span><h2 id="solve-panel-title">SOLVE · Tìm nghiệm gần đúng</h2><p>Giải f(x) = 0 từ giá trị đoán ban đầu.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="solve-panel-body">
        <div className="solve-panel-expression"><span>f(x) =</span><strong>{expression || "—"}</strong></div>
        <label className="solve-panel-field">Giá trị đoán ban đầu · x<input value={guess} onChange={event => { setGuess(event.target.value); setResult(""); setError(""); setRootValue(null); }} inputMode="decimal"/></label>
        <div className="solve-panel-meta"><span>Đơn vị góc: {angleUnit}</span><span>Phương pháp Newton có giảm bước</span></div>
        <button className="solve-panel-submit" onClick={calculate}>Tìm nghiệm</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="solve-panel-result"><span>KẾT QUẢ</span><strong>{result}</strong><button onClick={() => rootValue !== null && onSolved(rootValue, formatResult(rootValue))}>Lưu nghiệm vào X</button></div>}
      </div>
      <footer className="solve-panel-footer"><span>fx-580VN X · SOLVE</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
