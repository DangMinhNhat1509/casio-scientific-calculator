"use client";

import { useEffect, useState } from "react";
import { type Vector, vectorAdd, vectorAngle, vectorCross, vectorDot, vectorMagnitude, vectorScale, vectorSubtract, vectorUnit } from "@/core/modes/vector";
import { Rational } from "@/core/numeric/rational";

type VectorName = "VctA" | "VctB" | "VctC" | "VctD";
type StoredVectors = Record<VectorName, string[]>;
const names: VectorName[] = ["VctA", "VctB", "VctC", "VctD"];
const emptyVectors = (): StoredVectors => ({
  VctA: ["0", "0"], VctB: ["0", "0"], VctC: ["0", "0"], VctD: ["0", "0"],
});

function parseVector(values: string[]): Vector {
  return values.map(value => Rational.fromDecimal(value.trim() || "0"));
}
function formatVector(values: Vector): string[] {
  return values.map(value => value.toFractionString());
}
function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Math ERROR";
  return Number(value.toPrecision(12)).toString();
}

export default function VectorWorkspace({ onBack }: { onBack: () => void }) {
  const [vectors, setVectors] = useState<StoredVectors>(emptyVectors);
  const [selected, setSelected] = useState<VectorName>("VctA");
  const [rightOperand, setRightOperand] = useState<VectorName>("VctB");
  const [dimension, setDimension] = useState<2 | 3>(2);
  const [angleUnit, setAngleUnit] = useState<"DEG" | "RAD">("DEG");
  const [scalar, setScalar] = useState("2");
  const [vctAns, setVctAns] = useState<string[] | null>(null);
  const [scalarResult, setScalarResult] = useState<string | null>(null);
  const [resultLabel, setResultLabel] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-vectors-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { vectors?: Partial<StoredVectors>; vctAns?: string[] | null };
          const restored = { ...emptyVectors(), ...(parsed.vectors ?? {}) };
          setVectors(restored);
          setVctAns(parsed.vctAns ?? null);
          setDimension(restored.VctA.length === 3 ? 3 : 2);
        }
      } catch {
        setVectors(emptyVectors());
      } finally {
        setReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-vectors-v1", JSON.stringify({ vectors, vctAns }));
  }, [vectors, vctAns, ready]);

  const current = vectors[selected].slice(0, dimension);

  function resizeVector(name: VectorName, nextDimension: 2 | 3) {
    setVectors(previous => ({
      ...previous,
      [name]: Array.from({ length: nextDimension }, (_, index) => previous[name][index] ?? "0"),
    }));
    if (name === selected) setDimension(nextDimension);
    setError("");
  }

  function updateComponent(index: number, value: string) {
    setVectors(previous => ({
      ...previous,
      [selected]: previous[selected].map((item, position) => position === index ? value : item),
    }));
    setError("");
  }

  function runVectorOperation(label: string, operation: () => Vector | number[]) {
    try {
      const output = operation();
      setResultLabel(label);
      setVctAns(output.map(value => value instanceof Rational ? value.toFractionString() : formatNumber(value)));
      setScalarResult(null);
      setError("");
    } catch (cause) {
      setVctAns(null);
      setScalarResult(null);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  function runScalarOperation(label: string, operation: () => Rational | number) {
    try {
      const output = operation();
      setResultLabel(label);
      setScalarResult(output instanceof Rational ? output.toFractionString() : formatNumber(output));
      setError("");
    } catch (cause) {
      setScalarResult(null);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  function saveAnswer() {
    if (!vctAns) return;
    const answerName = window.prompt("Lưu VctAns vào biến nào? Nhập A, B, C hoặc D.");
    if (!answerName) return;
    const target = ({"A":"VctA","B":"VctB","C":"VctC","D":"VctD"} as Record<string, VectorName>)[answerName.trim().toUpperCase()];
    if (!target) { setError("Chọn A, B, C hoặc D."); return; }
    setVectors(previous => ({ ...previous, [target]: vctAns }));
    setSelected(target);
    setDimension(vctAns.length === 3 ? 3 : 2);
    setError("");
  }

  return <main className="page vector-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Vector · Véc-tơ</span></div>
      <div className="top-spacer"/>
      <span className="vector-mode-pill">VECTOR</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 05</span><h1>Tính toán véc-tơ</h1><p>Soạn thảo VctA–VctD, thực hiện phép toán và lưu VctAns.</p></div>
          <div className="matrix-ans-badge">VctAns</div>
        </div>
        <div className="matrix-editor-card">
          <div className="matrix-toolbar">
            <div className="matrix-tabs" role="tablist" aria-label="Chọn véc-tơ">
              {names.map(name => <button key={name} role="tab" aria-selected={selected === name} className={selected === name ? "selected" : ""} onClick={() => {
                setSelected(name);
                setDimension(vectors[name].length === 3 ? 3 : 2);
                if (rightOperand === name) setRightOperand(names.find(candidate => candidate !== name) ?? "VctB");
                setError("");
              }}>{name}</button>)}
            </div>
            <div className="vector-toolbar-options">
              <label>Chiều <select value={dimension} onChange={event => resizeVector(selected, Number(event.target.value) as 2 | 3)} aria-label="Số chiều"><option value={2}>2D</option><option value={3}>3D</option></select></label>
              <label>Góc <select value={angleUnit} onChange={event => setAngleUnit(event.target.value as "DEG" | "RAD")} aria-label="Đơn vị góc"><option value="DEG">DEG</option><option value="RAD">RAD</option></select></label>
            </div>
          </div>
          <div className="vector-editor">
            {current.map((value, index) => <label className="vector-component" key={index}>
              <span>{["X", "Y", "Z"][index]}</span>
              <input aria-label={`${selected} thành phần ${["X", "Y", "Z"][index]}`} value={value} inputMode="decimal" onChange={event => updateComponent(index, event.target.value)} onBlur={() => {
                try { Rational.fromDecimal(value.trim() || "0"); } catch { setError("Giá trị thành phần véc-tơ không hợp lệ."); }
              }}/>
            </label>)}
          </div>
          <div className="matrix-editor-footer"><span>Chọn 2D hoặc 3D; dữ liệu được lưu tự động.</span><button onClick={() => resizeVector(selected, dimension)}>Áp dụng chiều</button></div>
        </div>

        <div className="matrix-operations-card">
          <div className="operation-heading"><div><span className="eyebrow">TÍNH TOÁN</span><h2>Phép toán véc-tơ</h2></div></div>
          <div className="matrix-operand-row"><span>Véc-tơ hiện tại: <strong>{selected}</strong></span><label>Véc-tơ thứ hai <select value={rightOperand} onChange={event => setRightOperand(event.target.value as VectorName)}>{names.filter(name => name !== selected).map(name => <option key={name}>{name}</option>)}</select></label></div>
          <div className="matrix-extra-controls"><label>Hệ số nhân <input value={scalar} onChange={event => setScalar(event.target.value)} inputMode="decimal"/></label></div>
          <div className="operation-grid">
            <button onClick={() => runVectorOperation(`${selected} + ${rightOperand}`, () => vectorAdd(parseVector(vectors[selected].slice(0, dimension)), parseVector(vectors[rightOperand].slice(0, dimension))))}>Cộng véc-tơ <small>A + B</small></button>
            <button onClick={() => runVectorOperation(`${selected} − ${rightOperand}`, () => vectorSubtract(parseVector(vectors[selected].slice(0, dimension)), parseVector(vectors[rightOperand].slice(0, dimension))))}>Trừ véc-tơ <small>A − B</small></button>
            <button onClick={() => runVectorOperation(`${scalar} × ${selected}`, () => vectorScale(parseVector(vectors[selected].slice(0, dimension)), Rational.fromDecimal(scalar)))}>Nhân vô hướng <small>k × A</small></button>
            <button onClick={() => runScalarOperation(`${selected} · ${rightOperand}`, () => vectorDot(parseVector(vectors[selected].slice(0, dimension)), parseVector(vectors[rightOperand].slice(0, dimension))))}>Tích vô hướng <small>A · B</small></button>
            <button disabled={dimension !== 3} onClick={() => runVectorOperation(`${selected} × ${rightOperand}`, () => vectorCross(parseVector(vectors[selected].slice(0, dimension)), parseVector(vectors[rightOperand].slice(0, dimension))))}>Tích có hướng <small>A × B · 3D</small></button>
            <button onClick={() => runScalarOperation(`Abs(${selected})`, () => vectorMagnitude(parseVector(vectors[selected].slice(0, dimension))))}>Độ lớn <small>Abs(A)</small></button>
            <button onClick={() => runVectorOperation(`UnitV(${selected})`, () => vectorUnit(parseVector(vectors[selected].slice(0, dimension))))}>Véc-tơ đơn vị <small>UnitV(A)</small></button>
            <button onClick={() => runScalarOperation(`Angle(${selected}, ${rightOperand})`, () => vectorAngle(parseVector(vectors[selected].slice(0, dimension)), parseVector(vectors[rightOperand].slice(0, dimension)), angleUnit))}>Góc giữa hai véc-tơ <small>Angle(A, B)</small></button>
          </div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>

      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{resultLabel || "VctAns"}</h2></div><span className="result-symbol">＝</span></div>
        {scalarResult !== null ? <div className="scalar-result">{scalarResult}</div> : vctAns ? <>
          <div className="vector-result">
            {vctAns.map((value, index) => <div key={index}><span>{["X", "Y", "Z"][index]}</span><strong>{value}</strong></div>)}
          </div>
          <button className="save-answer-button" onClick={saveAnswer}>Lưu kết quả vào VctA–VctD</button>
        </> : <div className="matrix-empty-result"><div>↗</div><strong>Chưa có kết quả</strong><p>Chọn một phép toán để hiển thị VctAns hoặc kết quả số.</p></div>}
        <div className="matrix-result-note"><strong>Ghi nhớ</strong><p>VctA–VctD và VctAns được lưu tự động trên trình duyệt này.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Vector workspace</span><span>Hỗ trợ véc-tơ 2D và 3D</span></footer>
  </main>;
}
