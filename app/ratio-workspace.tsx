"use client";

import { useEffect, useState } from "react";
import { Rational } from "@/core/numeric/rational";
import { solveProportion } from "@/core/modes/ratio";

type MissingTerm = "a" | "b" | "c" | "d";
function parseRational(value: string): Rational {
  const fraction = value.trim().match(/^([+-]?\\d+)\\/([+-]?\\d+)$/);
  return fraction ? new Rational(BigInt(fraction[1]), BigInt(fraction[2])) : Rational.fromDecimal(value.trim());
}
const knownLabels: Record<MissingTerm, [string, string, string]> = {
  a: ["b", "c", "d"],
  b: ["a", "c", "d"],
  c: ["a", "b", "d"],
  d: ["a", "b", "c"],
};

export default function RatioWorkspace({ onBack }: { onBack: () => void }) {
  const [missing, setMissing] = useState<MissingTerm>("d");
  const [values, setValues] = useState<[string, string, string]>(["2", "3", "4"]);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-ratio-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ missing: MissingTerm; values: [string, string, string] }>;
          setMissing(parsed.missing ?? "d"); setValues(parsed.values ?? ["2", "3", "4"]);
        }
      } catch { setValues(["2", "3", "4"]); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-ratio-v1", JSON.stringify({ missing, values }));
  }, [missing, values, ready]);

  function solve() {
    try {
      if (values.some(value => !value.trim())) throw new RangeError("Data ERROR");
      const first = parseRational(values[0]);
      const second = parseRational(values[1]);
      const third = parseRational(values[2]);
      setResult(solveProportion(first, second, third, missing).toFractionString());
      setError("");
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  const labels = knownLabels[missing];
  const missingLabel = missing.toUpperCase();

  return <main className="page ratio-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Ratio · Tỉ lệ</span></div>
      <div className="top-spacer"/>
      <span className="ratio-mode-pill">RATIO</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 12</span><h1>Giải tỉ lệ thức</h1><p>Tìm giá trị còn thiếu trong a : b = c : d.</p></div><div className="matrix-ans-badge">a : b = c : d</div></div>
        <div className="matrix-editor-card">
          <div className="ratio-equation"><span>a</span><i>:</i><span>b</span><strong>=</strong><span>c</span><i>:</i><span>d</span></div>
          <div className="ratio-missing-select"><label>Giá trị cần tìm<select value={missing} onChange={event => { setMissing(event.target.value as MissingTerm); setResult(""); setError(""); }}><option value="a">a</option><option value="b">b</option><option value="c">c</option><option value="d">d</option></select></label></div>
          <div className="ratio-input-grid">{values.map((value, index) => <label key={labels[index]}><span>Nhập {labels[index]}</span><input value={value} onChange={event => { setValues(previous => previous.map((item, i) => i === index ? event.target.value : item) as [string, string, string]); setResult(""); setError(""); }}/></label>)}</div>
          <div className="ratio-known-note">Đang tìm <strong>{missingLabel}</strong>; ba ô nhập bên dưới tự đổi theo vị trí còn thiếu.</div>
          <div className="stats-calculate-row"><button onClick={solve}>Tính giá trị còn thiếu</button><span>Nhập số thập phân hoặc phân số; kết quả được giữ chính xác.</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ RATIO</span><h2>Giá trị {missingLabel}</h2></div><span className="result-symbol">÷</span></div>
        {result ? <div className="ratio-result-value">{missingLabel} = {result}</div> : <div className="matrix-empty-result"><div>∝</div><strong>Chưa có kết quả</strong><p>Chọn vị trí cần tìm, nhập ba giá trị còn lại rồi tính.</p></div>}
        <div className="matrix-result-note"><strong>Quan hệ tỉ lệ</strong><p>a : b = c : d tương đương a × d = b × c. Nếu mẫu số cần chia bằng 0, máy báo Math ERROR.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Ratio workspace</span><span>Exact proportion solver</span></footer>
  </main>;
}
