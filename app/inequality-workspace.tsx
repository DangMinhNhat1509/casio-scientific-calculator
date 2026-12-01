"use client";

import { useEffect, useState } from "react";
import { Rational } from "@/core/numeric/rational";
import { type InequalityRelation, type Interval, solveLinearInequality } from "@/core/modes/inequality";

type ResultState = "idle" | "all" | "empty" | "interval";
function formatInterval(value: Interval): string {
  if (value.lower === null && value.upper === null) return "ℝ";
  const left = value.lower === null ? "(-∞" : `${value.lowerInclusive ? "[" : "("}${value.lower.toFractionString()}`;
  const right = value.upper === null ? "+∞)" : `${value.upper.toFractionString()}${value.upperInclusive ? "]" : ")" }`;
  return `${left}, ${right}`;
}

export default function InequalityWorkspace({ onBack }: { onBack: () => void }) {
  const [coefficient, setCoefficient] = useState("2");
  const [constant, setConstant] = useState("-6");
  const [relation, setRelation] = useState<InequalityRelation>("<");
  const [interval, setInterval] = useState<Interval | null>(null);
  const [resultState, setResultState] = useState<ResultState>("idle");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-inequality-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ coefficient: string; constant: string; relation: InequalityRelation }>;
          setCoefficient(parsed.coefficient ?? "2"); setConstant(parsed.constant ?? "-6");
          setRelation(parsed.relation ?? "<");
        }
      } catch { setCoefficient("2"); setConstant("-6"); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-inequality-v1", JSON.stringify({ coefficient, constant, relation }));
  }, [coefficient, constant, relation, ready]);

  function solve() {
    try {
      if (!coefficient.trim() || !constant.trim()) throw new RangeError("Data ERROR");
      const a = Rational.fromDecimal(coefficient.trim());
      const b = Rational.fromDecimal(constant.trim());
      const next = solveLinearInequality(a, b, relation);
      setInterval(next);
      setResultState(next === null ? "empty" : next.lower === null && next.upper === null ? "all" : "interval");
      setError("");
    } catch (cause) {
      setInterval(null); setResultState("idle");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  const result = resultState === "empty" ? "∅" : resultState === "all" ? "ℝ" :
    resultState === "interval" && interval ? formatInterval(interval) : "—";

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
        <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 10</span><h1>Giải bất phương trình</h1><p>Giải bất phương trình tuyến tính một ẩn ax + b ⋚ 0.</p></div><div className="matrix-ans-badge">1 VAR</div></div>
        <div className="matrix-editor-card">
          <div className="inequality-formula">a·x + b <strong>{relation === "<" ? "<" : relation === "<=" ? "≤" : relation === ">" ? ">" : "≥"}</strong> 0</div>
          <div className="inequality-inputs">
            <label>Hệ số a<input value={coefficient} onChange={event => { setCoefficient(event.target.value); setResultState("idle"); setError(""); }}/></label>
            <label>Hệ số b<input value={constant} onChange={event => { setConstant(event.target.value); setResultState("idle"); setError(""); }}/></label>
            <label>Quan hệ<select value={relation} onChange={event => { setRelation(event.target.value as InequalityRelation); setResultState("idle"); setError(""); }}><option value="<">Nhỏ hơn (&lt;)</option><option value="<=">Nhỏ hơn hoặc bằng (≤)</option><option value=">">Lớn hơn (&gt;)</option><option value=">=">Lớn hơn hoặc bằng (≥)</option></select></label>
          </div>
          <div className="stats-calculate-row"><button onClick={solve}>Giải bất phương trình</button><span>Nghiệm được biểu diễn dưới dạng khoảng chính xác.</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
        <div className="matrix-operations-card inequality-examples">
          <div className="operation-heading"><div><span className="eyebrow">LƯU Ý</span><h2>Trường hợp đặc biệt</h2></div></div>
          <ul><li>a = 0 và mệnh đề đúng: mọi số thực đều là nghiệm.</li><li>a = 0 và mệnh đề sai: tập nghiệm rỗng.</li><li>a âm: chiều bất phương trình được đảo khi chia hai vế.</li></ul>
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">TẬP NGHIỆM</span><h2>Kết quả</h2></div><span className="result-symbol">x</span></div>
        <div className={resultState === "empty" ? "inequality-result empty" : "inequality-result"}>{result}</div>
        {resultState !== "idle" && <div className="inequality-result-caption">{resultState === "all" ? "Mọi số thực đều thỏa mãn." : resultState === "empty" ? "Không có giá trị x thỏa mãn." : "Tập nghiệm của bất phương trình."}</div>}
        <div className="matrix-result-note"><strong>Phạm vi hiện tại</strong><p>Hỗ trợ bất phương trình tuyến tính một ẩn với hệ số và kết quả phân số chính xác. Bất phương trình bậc cao sẽ bổ sung sau.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Inequality workspace</span><span>Linear inequality · Interval solution</span></footer>
  </main>;
}
