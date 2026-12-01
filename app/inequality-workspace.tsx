"use client";

import { useEffect, useState } from "react";
import {
  type InequalityRelation, type PolynomialInterval,
  solvePolynomialInequality,
} from "@/core/modes/inequality";

type Degree = 2 | 3 | 4;
type ResultState = "idle" | "all" | "empty" | "solution";
const coefficientNames = ["a", "b", "c", "d", "e"];
function defaultCoefficients(degree: Degree): string[] {
  if (degree === 2) return ["1", "2", "-3"];
  return Array.from({ length: degree + 1 }, () => "0");
}
function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  return Number(value.toPrecision(10)).toString();
}
function formatInterval(interval: PolynomialInterval): string {
  const lower = interval.lower;
  const upper = interval.upper;
  if (lower !== null && upper !== null && Math.abs(lower - upper) <= 1e-8 * Math.max(1, Math.abs(lower), Math.abs(upper)) &&
    interval.lowerInclusive && interval.upperInclusive) return `x = ${formatNumber((lower + upper) / 2)}`;
  if (lower === null) return `x ${interval.upperInclusive ? "≤" : "<"} ${formatNumber(upper!)}`;
  if (upper === null) return `x ${interval.lowerInclusive ? "≥" : ">"} ${formatNumber(lower)}`;
  return `${formatNumber(lower)} ${interval.lowerInclusive ? "≤" : "<"} x ${interval.upperInclusive ? "≤" : "<"} ${formatNumber(upper)}`;
}
function formulaFor(degree: Degree): string {
  if (degree === 2) return "ax² + bx + c";
  if (degree === 3) return "ax³ + bx² + cx + d";
  return "ax⁴ + bx³ + cx² + dx + e";
}
function powerLabel(degree: Degree, index: number): string {
  const power = degree - index;
  return power === 0 ? coefficientNames[index] : power === 1
    ? `${coefficientNames[index]} · x`
    : `${coefficientNames[index]} · x^${power}`;
}

export default function InequalityWorkspace({ onBack }: { onBack: () => void }) {
  const [degree, setDegree] = useState<Degree>(2);
  const [coefficients, setCoefficients] = useState<string[]>(defaultCoefficients(2));
  const [relation, setRelation] = useState<InequalityRelation>("<");
  const [intervals, setIntervals] = useState<PolynomialInterval[] | null>(null);
  const [resultState, setResultState] = useState<ResultState>("idle");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-inequality-v2");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ degree: Degree; coefficients: string[]; relation: InequalityRelation }>;
          const nextDegree: Degree = parsed.degree === 3 || parsed.degree === 4 ? parsed.degree : 2;
          setDegree(nextDegree);
          setCoefficients(parsed.coefficients?.length === nextDegree + 1
            ? parsed.coefficients : defaultCoefficients(nextDegree));
          setRelation(parsed.relation === "<=" || parsed.relation === ">" || parsed.relation === ">="
            ? parsed.relation : "<");
        } else {
          const legacy = window.localStorage.getItem("fx580vnx-inequality-v1");
          if (legacy) {
            const parsed = JSON.parse(legacy) as Partial<{ coefficient: string; constant: string; relation: InequalityRelation }>;
            setCoefficients(["0", parsed.coefficient ?? "2", parsed.constant ?? "-6"]);
            setRelation(parsed.relation === "<=" || parsed.relation === ">" || parsed.relation === ">="
              ? parsed.relation : "<");
          }
        }
      } catch {
        setDegree(2); setCoefficients(defaultCoefficients(2)); setRelation("<");
      } finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-inequality-v2", JSON.stringify({ degree, coefficients, relation }));
  }, [degree, coefficients, relation, ready]);

  function clearResult() {
    setIntervals(null); setResultState("idle"); setError("");
  }
  function changeDegree(value: Degree) {
    setDegree(value);
    setCoefficients(defaultCoefficients(value));
    clearResult();
  }
  function updateCoefficient(index: number, value: string) {
    setCoefficients(previous => previous.map((item, i) => i === index ? value : item));
    clearResult();
  }
  function solve() {
    try {
      const values = coefficients.map(value => {
        if (!value.trim()) throw new RangeError("Data ERROR");
        const number = Number(value);
        if (!Number.isFinite(number)) throw new RangeError("Data ERROR");
        return number;
      });
      const next = solvePolynomialInequality(values, relation);
      setIntervals(next);
      setResultState(next.length === 0 ? "empty" :
        next.length === 1 && next[0].lower === null && next[0].upper === null ? "all" : "solution");
      setError("");
    } catch (cause) {
      setIntervals(null); setResultState("idle");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  const relationLabel = relation === "<" ? "<" : relation === "<=" ? "≤" : relation === ">" ? ">" : "≥";
  const formula = formulaFor(degree);
  const resultText = resultState === "empty" ? "No Solution" : resultState === "all" ? "All Real Numbers" : "—";

  return <main className="page inequality-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Inequality · Bất phương trình</span></div>
      <div className="top-spacer"/>
      <span className="inequality-mode-pill">INEQ</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 10</span><h1>Giải bất phương trình</h1><p>Bất phương trình đa thức bậc 2, 3 và 4.</p></div>
          <div className="matrix-ans-badge">POLYNOMIAL</div>
        </div>
        <div className="matrix-editor-card">
          <div className="inequality-polynomial-toolbar">
            <label>Bậc đa thức<select value={degree} onChange={event => changeDegree(Number(event.target.value) as Degree)}>
              <option value={2}>Bậc 2</option><option value={3}>Bậc 3</option><option value={4}>Bậc 4</option>
            </select></label>
            <label>Quan hệ<select value={relation} onChange={event => { setRelation(event.target.value as InequalityRelation); clearResult(); }}>
              <option value=">">Lớn hơn (&gt;)</option><option value="<">Nhỏ hơn (&lt;)</option>
              <option value=">=">Lớn hơn hoặc bằng (≥)</option><option value="<=">Nhỏ hơn hoặc bằng (≤)</option>
            </select></label>
          </div>
          <div className="inequality-formula">{formula} <strong>{relationLabel}</strong> 0</div>
          <div className="inequality-polynomial-inputs">
            {coefficients.map((value, index) => <label key={index}>
              <span>{powerLabel(degree, index)}</span>
              <input aria-label={`Hệ số ${coefficientNames[index]}`} inputMode="decimal" value={value}
                onChange={event => updateCoefficient(index, event.target.value)} />
            </label>)}
          </div>
          <div className="stats-calculate-row"><button onClick={solve}>Giải bất phương trình</button><span>Nhập hệ số theo thứ tự từ bậc cao nhất đến hằng số.</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
        <div className="matrix-operations-card inequality-examples">
          <div className="operation-heading"><div><span className="eyebrow">LƯU Ý</span><h2>Trường hợp đặc biệt</h2></div></div>
          <ul>
            <li>Hệ số bậc cao nhất bằng 0: tự động giảm bậc đa thức.</li>
            <li>Nghiệm bội chẵn không làm đổi dấu đa thức qua nghiệm đó.</li>
            <li>Dấu ≤ hoặc ≥ bao gồm các nghiệm biên; dấu &lt; hoặc &gt; loại trừ nghiệm biên.</li>
          </ul>
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">TẬP NGHIỆM</span><h2>Kết quả</h2></div><span className="result-symbol">x</span></div>
        {resultState === "solution" && intervals ? <div className="inequality-solution-list">
          {intervals.map((interval, index) => <div key={index}><span>{String(index + 1).padStart(2, "0")}</span><strong>{formatInterval(interval)}</strong></div>)}
        </div> : <div className={resultState === "empty" ? "inequality-result empty" : "inequality-result"}>{resultText}</div>}
        {resultState !== "idle" && <div className="inequality-result-caption">
          {resultState === "all" ? "Mọi số thực đều thỏa mãn." : resultState === "empty" ? "Không có giá trị x thỏa mãn." : `${intervals?.length ?? 0} khoảng nghiệm trên trục số.`}
        </div>}
        <div className="matrix-result-note"><strong>Phạm vi giải</strong><p>Hỗ trợ đa thức bậc 2–4, kể cả nghiệm thực bội, nhiều khoảng nghiệm và trường hợp vô nghiệm hoặc mọi số thực.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Inequality workspace</span><span>Polynomial degree 2–4 · Four relations</span></footer>
  </main>;
}
