"use client";

import { useEffect, useState } from "react";
import { type AngleUnit } from "@/core/evaluate";
import { calculateExpression } from "@/core/evaluator/calculate";
import { type ComparisonOperator, verifyComparison } from "@/core/modes/verify";

export default function VerifyWorkspace({ onBack }: { onBack: () => void }) {
  const [left, setLeft] = useState("2+3");
  const [right, setRight] = useState("5");
  const [operator, setOperator] = useState<ComparisonOperator>("=");
  const [angle, setAngle] = useState<AngleUnit>("DEG");
  const [verified, setVerified] = useState<boolean | null>(null);
  const [leftValue, setLeftValue] = useState("");
  const [rightValue, setRightValue] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-verify-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ left: string; right: string; operator: ComparisonOperator; angle: AngleUnit }>;
          setLeft(parsed.left ?? "2+3"); setRight(parsed.right ?? "5");
          setOperator(parsed.operator ?? "="); setAngle(parsed.angle ?? "DEG");
        }
      } catch { setLeft("2+3"); setRight("5"); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-verify-v1", JSON.stringify({ left, right, operator, angle }));
  }, [left, right, operator, angle, ready]);

  function verify() {
    try {
      if (!left.trim() || !right.trim()) throw new SyntaxError("Syntax ERROR");
      const leftResult = calculateExpression(left, angle);
      const rightResult = calculateExpression(right, angle);
      const result = verifyComparison(left, operator, right, angle);
      setLeftValue(leftResult); setRightValue(rightResult); setVerified(result); setError("");
    } catch (cause) {
      setLeftValue(""); setRightValue(""); setVerified(null);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <main className="page verify-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Verify · Kiểm chứng</span></div>
      <div className="top-spacer"/>
      <button className="angle-toggle" onClick={() => { setAngle(value => value === "DEG" ? "RAD" : value === "RAD" ? "GRA" : "DEG"); setVerified(null); }}>{angle}</button>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 11</span><h1>Kiểm chứng mệnh đề</h1><p>So sánh hai biểu thức toán học theo quan hệ đã chọn.</p></div><div className="matrix-ans-badge">VERIFY</div></div>
        <div className="matrix-editor-card">
          <div className="verify-expression-row">
            <label>Biểu thức trái<input value={left} onChange={event => { setLeft(event.target.value); setVerified(null); setError(""); }} spellCheck={false} placeholder="Ví dụ: sin(30)"/></label>
            <label>Quan hệ<select value={operator} onChange={event => { setOperator(event.target.value as ComparisonOperator); setVerified(null); }}><option value="=">=</option><option value="≠">≠</option><option value="<">&lt;</option><option value=">">&gt;</option><option value="≤">≤</option><option value="≥">≥</option></select></label>
            <label>Biểu thức phải<input value={right} onChange={event => { setRight(event.target.value); setVerified(null); setError(""); }} spellCheck={false} placeholder="Ví dụ: 0.5"/></label>
          </div>
          <div className="verify-preview-expression">{left || "…" } <strong>{operator}</strong> {right || "…"}</div>
          <div className="stats-calculate-row"><button onClick={verify}>Kiểm chứng</button><span>Hỗ trợ biểu thức khoa học và so sánh phân số chính xác.</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ VERIFY</span><h2>Mệnh đề</h2></div><span className="result-symbol">?</span></div>
        {verified === null ? <div className="matrix-empty-result"><div>?</div><strong>Chưa kiểm chứng</strong><p>Nhập hai biểu thức rồi nhấn Kiểm chứng.</p></div> : <div className={verified ? "verify-result true" : "verify-result false"}><strong>{verified ? "TRUE · ĐÚNG" : "FALSE · SAI"}</strong><span>{left} {operator} {right}</span></div>}
        {verified !== null && <div className="verify-evaluated-values"><div><span>Giá trị trái</span><strong>{leftValue}</strong></div><div><span>Giá trị phải</span><strong>{rightValue}</strong></div></div>}
        <div className="matrix-result-note"><strong>Quan hệ hỗ trợ</strong><p>= · ≠ · &lt; · &gt; · ≤ · ≥. Chế độ góc DEG/RAD/GRA áp dụng cho các hàm lượng giác trong biểu thức.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Verify workspace</span><span>Exact expression comparison</span></footer>
  </main>;
}
