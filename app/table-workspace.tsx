"use client";

import { useEffect, useState } from "react";
import { type AngleUnit } from "@/core/evaluate";
import { type TableRow, generateTable } from "@/core/modes/table";

function formatX(value: number): string {
  return Number(value.toPrecision(12)).toString();
}

export default function TableWorkspace({ onBack }: { onBack: () => void }) {
  const [fExpression, setFExpression] = useState("x^2");
  const [gExpression, setGExpression] = useState("sin(x)");
  const [useSecondFunction, setUseSecondFunction] = useState(false);
  const [start, setStart] = useState("-5");
  const [end, setEnd] = useState("5");
  const [step, setStep] = useState("1");
  const [angle, setAngle] = useState<AngleUnit>("DEG");
  const [rows, setRows] = useState<TableRow[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-table-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ fExpression: string; gExpression: string; useSecondFunction: boolean; start: string; end: string; step: string; angle: AngleUnit }>;
          setFExpression(parsed.fExpression ?? "x^2"); setGExpression(parsed.gExpression ?? "sin(x)");
          setUseSecondFunction(parsed.useSecondFunction ?? false);
          setStart(parsed.start ?? "-5"); setEnd(parsed.end ?? "5"); setStep(parsed.step ?? "1");
          setAngle(parsed.angle ?? "DEG");
        }
      } catch { setFExpression("x^2"); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-table-v1", JSON.stringify({ fExpression, gExpression, useSecondFunction, start, end, step, angle }));
  }, [fExpression, gExpression, useSecondFunction, start, end, step, angle, ready]);

  function calculate() {
    try {
      const startValue = Number(start), endValue = Number(end), stepValue = Number(step);
      if (![start, end, step].every(value => value.trim() !== "") || ![startValue, endValue, stepValue].every(Number.isFinite)) throw new RangeError("Data ERROR");
      const output = generateTable(fExpression, startValue, endValue, stepValue, useSecondFunction ? gExpression : undefined, angle);
      setRows(output); setError("");
    } catch (cause) {
      setRows([]);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <main className="page table-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Table · Bảng giá trị</span></div>
      <div className="top-spacer"/>
      <span className="table-mode-pill">TABLE</span>
    </header>
    <section className="table-workspace">
      <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 08</span><h1>Tạo bảng giá trị</h1><p>Tính f(x) và tùy chọn g(x) theo khoảng giá trị x.</p></div><div className="matrix-ans-badge">200 ROWS</div></div>
      <div className="matrix-editor-card">
        <div className="table-function-grid">
          <label><span>f(x)</span><input value={fExpression} onChange={event => setFExpression(event.target.value)} spellCheck={false} placeholder="Ví dụ: x^2 + 1"/></label>
          <label className="table-function-toggle"><span>Hàm thứ hai</span><button className={useSecondFunction ? "enabled" : ""} onClick={() => { setUseSecondFunction(value => !value); setRows([]); }}>g(x) {useSecondFunction ? "BẬT" : "TẮT"}</button></label>
          {useSecondFunction && <label><span>g(x)</span><input value={gExpression} onChange={event => setGExpression(event.target.value)} spellCheck={false} placeholder="Ví dụ: sin(x)"/></label>}
        </div>
        <div className="table-range-grid">
          <label>x bắt đầu<input value={start} onChange={event => setStart(event.target.value)} inputMode="decimal"/></label>
          <label>x kết thúc<input value={end} onChange={event => setEnd(event.target.value)} inputMode="decimal"/></label>
          <label>Bước (Step)<input value={step} onChange={event => setStep(event.target.value)} inputMode="decimal"/></label>
          <label>Góc<select value={angle} onChange={event => setAngle(event.target.value as AngleUnit)}><option value="DEG">DEG</option><option value="RAD">RAD</option><option value="GRA">GRA</option></select></label>
        </div>
        <div className="stats-calculate-row"><button onClick={calculate}>Tạo bảng</button><span>Biểu thức hỗ trợ biến x và các hàm khoa học hiện có.</span></div>
        {error && <p className="matrix-error" role="alert">{error}</p>}
      </div>
      <div className="matrix-operations-card table-results-card">
        <div className="operation-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>Bảng giá trị</h2></div><span className="table-row-count">{rows.length}/200</span></div>
        {rows.length ? <div className="table-results-scroll"><table className="table-results">
          <thead><tr><th>x</th><th>f(x)</th>{useSecondFunction && <th>g(x)</th>}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}><td>{formatX(row.x)}</td><td>{row.f}</td>{useSecondFunction && <td>{row.g ?? "—"}</td>}</tr>)}</tbody>
        </table></div> : <div className="matrix-empty-result"><div>ƒ</div><strong>Chưa có bảng dữ liệu</strong><p>Nhập biểu thức và khoảng x, sau đó nhấn Tạo bảng.</p></div>}
      </div>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Table workspace</span><span>f(x) · g(x) · x range</span></footer>
  </main>;
}
