"use client";

import { useEffect, useState } from "react";
import { type BaseOperation, type NumericBase, calculateBaseOperation, formatBaseValue, parseBaseValue } from "@/core/modes/base-n";
import ModeKeyHints from "@/app/mode-key-hints";

const bases: { value: NumericBase; label: string; name: string }[] = [
  { value: 2, label: "BIN", name: "Nhị phân" },
  { value: 8, label: "OCT", name: "Bát phân" },
  { value: 10, label: "DEC", name: "Thập phân" },
  { value: 16, label: "HEX", name: "Thập lục phân" },
];
const operations: { value: BaseOperation; label: string; symbol: string; unary?: boolean }[] = [
  { value: "add", label: "Cộng", symbol: "A + B" },
  { value: "subtract", label: "Trừ", symbol: "A − B" },
  { value: "multiply", label: "Nhân", symbol: "A × B" },
  { value: "divide", label: "Chia", symbol: "A ÷ B" },
  { value: "and", label: "AND", symbol: "A and B" },
  { value: "or", label: "OR", symbol: "A or B" },
  { value: "xor", label: "XOR", symbol: "A xor B" },
  { value: "xnor", label: "XNOR", symbol: "A xnor B" },
  { value: "not", label: "NOT", symbol: "Not(A)", unary: true },
  { value: "neg", label: "NEG", symbol: "Neg(A)", unary: true },
];

export default function BaseNWorkspace({ onBack }: { onBack: () => void }) {
  const [base, setBase] = useState<NumericBase>(10);
  const [left, setLeft] = useState("10");
  const [right, setRight] = useState("2");
  const [resultValue, setResultValue] = useState<string | null>(null);
  const [resultLabel, setResultLabel] = useState("Kết quả");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-base-n-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { base?: NumericBase; left?: string; right?: string; resultValue?: string | null; resultLabel?: string };
          setBase(parsed.base ?? 10);
          setLeft(parsed.left ?? "10");
          setRight(parsed.right ?? "2");
          setResultValue(parsed.resultValue ?? null);
          setResultLabel(parsed.resultLabel ?? "Kết quả");
        }
      } catch {
        setBase(10); setLeft("10"); setRight("2");
      } finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-base-n-v1", JSON.stringify({ base, left, right, resultValue, resultLabel }));
  }, [base, left, right, resultValue, resultLabel, ready]);

  function changeBase(next: NumericBase) {
    if (next === base) return;
    const convert = (value: string) => {
      try { return formatBaseValue(parseBaseValue(value || "0", base), next); }
      catch { return value; }
    };
    setLeft(convert(left));
    setRight(convert(right));
    setBase(next);
    setError("");
  }

  function run(operation: BaseOperation) {
    try {
      const a = parseBaseValue(left || "0", base);
      const b = operations.find(item => item.value === operation)?.unary ? undefined : parseBaseValue(right || "0", base);
      const output = calculateBaseOperation(operation, a, b);
      setResultValue(output.toString(10));
      setResultLabel(operations.find(item => item.value === operation)?.symbol ?? operation);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Math ERROR");
      setResultValue(null);
    }
  }

  const result = resultValue === null ? "—" : formatBaseValue(BigInt(resultValue), base);

  return <main className="page basen-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Base-N · Hệ đếm</span></div>
      <div className="top-spacer"/>
      <span className="basen-mode-pill">{bases.find(item => item.value === base)?.label}</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 03</span><h1>Tính toán cơ số N</h1><p>Nhập số nguyên, thực hiện phép toán và chuyển đổi hệ đếm.</p></div>
          <div className="matrix-ans-badge">32-BIT</div>
        </div>
        <ModeKeyHints mode="Base-N"/>
        <div className="matrix-editor-card">
          <div className="basen-base-select">
            <span>Hệ số đang dùng</span>
            <div className="matrix-tabs" role="tablist" aria-label="Chọn hệ đếm">
              {bases.map(item => <button key={item.value} role="tab" aria-selected={base === item.value} className={base === item.value ? "selected" : ""} onClick={() => changeBase(item.value)}><strong>{item.label}</strong><small>{item.value}</small></button>)}
            </div>
          </div>
          <div className="basen-input-grid">
            <label><span>Giá trị A · {bases.find(item => item.value === base)?.name}</span><input value={left} onChange={event => { setLeft(event.target.value.toUpperCase()); setError(""); }} spellCheck={false} autoCapitalize="characters" aria-label="Giá trị A"/></label>
            <label><span>Giá trị B · {bases.find(item => item.value === base)?.name}</span><input value={right} onChange={event => { setRight(event.target.value.toUpperCase()); setError(""); }} spellCheck={false} autoCapitalize="characters" aria-label="Giá trị B"/></label>
          </div>
          <div className="matrix-editor-footer"><span>Không nhập phân số hoặc số mũ. HEX dùng chữ A–F.</span><button onClick={() => { setLeft("0"); setRight("0"); setResultValue(null); setError(""); }}>Xóa dữ liệu</button></div>
        </div>
        <div className="matrix-operations-card">
          <div className="operation-heading"><div><span className="eyebrow">PHÉP TOÁN</span><h2>Số học và logic</h2></div></div>
          <div className="operation-grid basen-operation-grid">
            {operations.map(item => <button key={item.value} onClick={() => run(item.value)}>{item.label}<small>{item.symbol}</small></button>)}
          </div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{resultLabel}</h2></div><span className="result-symbol">＝</span></div>
        <div className="basen-result-value">{result}</div>
        <div className="basen-conversions">
          <strong>Chuyển đổi kết quả</strong>
          {resultValue === null ? <p>Thực hiện phép tính để xem kết quả ở các hệ.</p> : bases.map(item => <button key={item.value} className={base === item.value ? "active" : ""} onClick={() => changeBase(item.value)}><span>{item.label}</span><strong>{formatBaseValue(BigInt(resultValue), item.value)}</strong></button>)}
        </div>
        <div className="matrix-result-note"><strong>Miền số fx-580VN X</strong><p>Giá trị có dấu 32-bit: −2.147.483.648 đến 2.147.483.647. Số âm trong BIN/OCT/HEX hiển thị theo bù hai.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Base-N workspace</span><span>DEC · HEX · BIN · OCT</span></footer>
  </main>;
}
