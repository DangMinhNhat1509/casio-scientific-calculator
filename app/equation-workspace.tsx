"use client";

import { useEffect, useState } from "react";
import { Rational as ExactRational } from "@/core/numeric/rational";
import { solveLinearSystem, solvePolynomial } from "@/core/modes/equation";
import { formatComplex } from "@/core/modes/complex";

type EquationType = "simultaneous" | "quadratic";
const variableNames = ["x", "y", "z", "w"];
const initialMatrix = [
  ["2", "1", "0", "0"],
  ["1", "-1", "0", "0"],
  ["0", "0", "1", "0"],
  ["0", "0", "0", "1"],
];
const initialConstants = ["5", "1", "3", "4"];

export default function EquationWorkspace({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<EquationType>("simultaneous");
  const [unknowns, setUnknowns] = useState<2 | 3 | 4>(2);
  const [coefficients, setCoefficients] = useState<string[][]>(initialMatrix);
  const [constants, setConstants] = useState<string[]>(initialConstants);
  const [a, setA] = useState("1");
  const [b, setB] = useState("-5");
  const [c, setC] = useState("6");
  const [d, setD] = useState("-7");
  const [e, setE] = useState("0");
  const [degree, setDegree] = useState<2 | 3 | 4>(2);
  const [results, setResults] = useState<{ label: string; value: string }[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-equation-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ type: EquationType; unknowns: 2 | 3 | 4; coefficients: string[][]; constants: string[]; a: string; b: string; c: string; d: string; e: string; degree: 2 | 3 | 4 }>;
          setType(parsed.type ?? "simultaneous"); setUnknowns(parsed.unknowns ?? 2);
          setCoefficients(parsed.coefficients?.length === 4 ? parsed.coefficients : initialMatrix);
          setConstants(parsed.constants?.length === 4 ? parsed.constants : initialConstants);
          setA(parsed.a ?? "1"); setB(parsed.b ?? "-5"); setC(parsed.c ?? "6");
          setD(parsed.d ?? "-7"); setE(parsed.e ?? "0"); setDegree(parsed.degree ?? 2);
        }
      } catch { setCoefficients(initialMatrix); setConstants(initialConstants); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-equation-v1", JSON.stringify({ type, unknowns, coefficients, constants, a, b, c, d, e, degree }));
  }, [type, unknowns, coefficients, constants, a, b, c, d, e, degree, ready]);

  function updateCoefficient(row: number, column: number, value: string) {
    setCoefficients(previous => previous.map((items, index) => index === row ? items.map((item, col) => col === column ? value : item) : items));
    setResults([]); setError("");
  }
  function updateConstant(row: number, value: string) {
    setConstants(previous => previous.map((item, index) => index === row ? value : item));
    setResults([]); setError("");
  }
  function solve() {
    try {
      if (type === "simultaneous") {
        const matrix = coefficients.slice(0, unknowns).map(row => row.slice(0, unknowns).map(value => ExactRational.fromDecimal(value.trim())));
        const values = constants.slice(0, unknowns).map(value => ExactRational.fromDecimal(value.trim()));
        const roots = solveLinearSystem(matrix, values);
        setResults(roots.map((value, index) => ({ label: variableNames[index], value: value.toFractionString() })));
      } else {
        const coefficientValues = degree === 2 ? [a, b, c] : degree === 3 ? [a, b, c, d] : [a, b, c, d, e];
        if (!coefficientValues.every(value => value.trim() !== "")) throw new RangeError("Data ERROR");
        const roots = solvePolynomial(coefficientValues.map(Number));
        setResults(roots.map((value, index) => ({ label: `x${index + 1}`, value: formatComplex(value) })));
      }
      setError("");
    } catch (cause) {
      setResults([]);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <main className="page equation-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Equation/Func · Phương trình</span></div>
      <div className="top-spacer"/>
      <span className="equation-mode-pill">EQN</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 09</span><h1>Giải phương trình</h1><p>Hệ phương trình tuyến tính hoặc đa thức bậc hai đến bậc bốn.</p></div><div className="matrix-ans-badge">EQN</div></div>
        <div className="matrix-editor-card">
          <div className="stats-type-tabs">
            <button className={type === "simultaneous" ? "selected" : ""} onClick={() => { setType("simultaneous"); setResults([]); setError(""); }}>Simultaneous <small>Hệ phương trình</small></button>
            <button className={type === "quadratic" ? "selected" : ""} onClick={() => { setType("quadratic"); setResults([]); setError(""); }}>Polynomial <small>Bậc 2–4</small></button>
          </div>
          {type === "simultaneous" ? <>
            <div className="equation-toolbar"><label>Số ẩn<select value={unknowns} onChange={event => { setUnknowns(Number(event.target.value) as 2 | 3 | 4); setResults([]); setError(""); }}><option value={2}>2 ẩn</option><option value={3}>3 ẩn</option><option value={4}>4 ẩn</option></select></label><span>ax + by + cz + dw = e</span></div>
            <div className="equation-matrix">
              {Array.from({ length: unknowns }, (_, row) => <div className="equation-row" key={row} style={{ gridTemplateColumns: `repeat(${unknowns}, minmax(0,1fr)) 90px` }}>
                {Array.from({ length: unknowns }, (_, column) => <label key={column}><span>{variableNames[column]}</span><input aria-label={`Hệ số hàng ${row + 1} ẩn ${variableNames[column]}`} value={coefficients[row][column]} onChange={event => updateCoefficient(row, column, event.target.value)}/></label>)}
                <label className="equation-constant"><span>=</span><input aria-label={`Hằng số hàng ${row + 1}`} value={constants[row]} onChange={event => updateConstant(row, event.target.value)}/></label>
              </div>)}
            </div>
          </> : <div className="polynomial-inputs">
            <div className="polynomial-toolbar"><div className="quadratic-formula">{degree === 2 ? "ax² + bx + c = 0" : degree === 3 ? "ax³ + bx² + cx + d = 0" : "ax⁴ + bx³ + cx² + dx + e = 0"}</div><label>Bậc<select value={degree} onChange={event => { setDegree(Number(event.target.value) as 2 | 3 | 4); setResults([]); setError(""); }}><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option></select></label></div>
            <label>a<input value={a} onChange={event => { setA(event.target.value); setResults([]); }}/></label>
            <label>b<input value={b} onChange={event => { setB(event.target.value); setResults([]); }}/></label>
            <label>c<input value={c} onChange={event => { setC(event.target.value); setResults([]); }}/></label>
            {degree >= 3 && <label>d<input value={d} onChange={event => { setD(event.target.value); setResults([]); }}/></label>}
            {degree >= 4 && <label>e<input value={e} onChange={event => { setE(event.target.value); setResults([]); }}/></label>}
            <p>Cho phép hệ số đầu bằng 0 để giảm bậc. Nghiệm có thể là số thực hoặc số phức.</p>
          </div>}
          <div className="stats-calculate-row"><button onClick={solve}>Giải phương trình</button><span>{type === "simultaneous" ? `Hệ ${unknowns} phương trình · nghiệm chính xác` : `Đa thức bậc ${degree} · nghiệm thực hoặc phức`}</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">NGHIỆM</span><h2>Kết quả giải</h2></div><span className="result-symbol">＝</span></div>
        {results.length ? <div className="equation-results">{results.map(item => <div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}</div> : <div className="matrix-empty-result"><div>∑</div><strong>Chưa có nghiệm</strong><p>Nhập hệ số rồi nhấn Giải phương trình.</p></div>}
        <div className="matrix-result-note"><strong>Phạm vi hiện tại</strong><p>Hệ tuyến tính tối đa 4 ẩn và đa thức bậc 2, 3 hoặc 4. Function Solver sẽ được bổ sung sau.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Equation workspace</span><span>Simultaneous · Polynomial 2–4</span></footer>
  </main>;
}
