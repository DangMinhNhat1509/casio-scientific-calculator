"use client";

import { useEffect, useState } from "react";
import { type AngleUnit } from "@/core/evaluate";
import ModeKeyHints from "@/app/mode-key-hints";
import {
  type ComplexNumber, complex, complexAdd, complexArgument, complexConjugate,
  complexDivide, complexExp, complexLog, complexMagnitude, complexMultiply,
  complexPower, complexSqrt, complexSubtract, formatComplex,
} from "@/core/modes/complex";

type Pair = { first: string; second: string };
type StoredComplex = { a: Pair; b: Pair; angleUnit: AngleUnit; inputFormat: "rect" | "polar"; outputFormat: "rect" | "polar" };
const initial: StoredComplex = { a: { first: "2", second: "3" }, b: { first: "1", second: "-4" }, angleUnit: "DEG", inputFormat: "rect", outputFormat: "rect" };

function numberValue(value: string): number {
  const parsed = Number(value.trim() || "0");
  if (!Number.isFinite(parsed)) throw new RangeError("Math ERROR");
  return parsed;
}
function fromPair(pair: Pair, format: "rect" | "polar", unit: AngleUnit): ComplexNumber {
  const first = numberValue(pair.first);
  const second = numberValue(pair.second);
  if (format === "rect") return complex(first, second);
  const radians = unit === "DEG" ? second * Math.PI / 180 : unit === "GRA" ? second * Math.PI / 200 : second;
  return complex(first * Math.cos(radians), first * Math.sin(radians));
}
function formatPolar(value: ComplexNumber, unit: AngleUnit): string {
  const magnitude = complexMagnitude(value);
  let angle = complexArgument(value, unit);
  const halfTurn = unit === "DEG" ? 180 : unit === "GRA" ? 200 : Math.PI;
  if (Math.abs(angle + halfTurn) < 1e-10) angle = halfTurn;
  const suffix = unit === "DEG" ? "°" : unit === "GRA" ? " gon" : "";
  return `${Number(magnitude.toPrecision(12)).toString()}∠${Number(angle.toPrecision(12)).toString()}${suffix}`;
}
function formatNumber(value: number): string {
  if (!Number.isFinite(value)) throw new RangeError("Math ERROR");
  return Number(value.toPrecision(12)).toString();
}

export default function ComplexWorkspace({ onBack }: { onBack: () => void }) {
  const [a, setA] = useState<Pair>(initial.a);
  const [b, setB] = useState<Pair>(initial.b);
  const [angleUnit, setAngleUnit] = useState<AngleUnit>("DEG");
  const [inputFormat, setInputFormat] = useState<"rect" | "polar">("rect");
  const [outputFormat, setOutputFormat] = useState<"rect" | "polar">("rect");
  const [resultValue, setResultValue] = useState<ComplexNumber | number | null>(null);
  const [resultLabel, setResultLabel] = useState("Kết quả");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-complex-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<StoredComplex>;
          setA(parsed.a ?? initial.a);
          setB(parsed.b ?? initial.b);
          setAngleUnit(parsed.angleUnit ?? "DEG");
          setInputFormat(parsed.inputFormat ?? "rect");
          setOutputFormat(parsed.outputFormat ?? "rect");
        }
      } catch {
        setA(initial.a); setB(initial.b);
      } finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-complex-v1", JSON.stringify({ a, b, angleUnit, inputFormat, outputFormat }));
  }, [a, b, angleUnit, inputFormat, outputFormat, ready]);

  function run(label: string, operation: () => ComplexNumber | number) {
    try {
      const output = operation();
      setResultLabel(label);
      setResultValue(output);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Math ERROR");
      setResultValue(null);
    }
  }

  const result = resultValue === null ? "—" : typeof resultValue === "number" ? formatNumber(resultValue) : outputFormat === "rect" ? formatComplex(resultValue) : formatPolar(resultValue, angleUnit);

  function changeAngleUnit(nextUnit: AngleUnit) {
    if (nextUnit === angleUnit) return;
    if (inputFormat === "polar") {
      const convert = (pair: Pair): Pair => {
        const value = fromPair(pair, inputFormat, angleUnit);
        return { first: formatNumber(complexMagnitude(value)), second: formatNumber(complexArgument(value, nextUnit)) };
      };
      setA(convert(a)); setB(convert(b));
    }
    setAngleUnit(nextUnit); setError("");
  }

  function changeInputFormat(nextFormat: "rect" | "polar") {
    if (nextFormat === inputFormat) return;
    const convert = (pair: Pair): Pair => {
      const value = fromPair(pair, inputFormat, angleUnit);
      return nextFormat === "rect"
        ? { first: formatNumber(value.re), second: formatNumber(value.im) }
        : { first: formatNumber(complexMagnitude(value)), second: formatNumber(complexArgument(value, angleUnit)) };
    };
    setA(convert(a)); setB(convert(b)); setInputFormat(nextFormat); setError("");
  }

  function readA() { return fromPair(a, inputFormat, angleUnit); }
  function readB() { return fromPair(b, inputFormat, angleUnit); }
  function updatePair(which: "A" | "B", field: "first" | "second", value: string) {
    const setter = which === "A" ? setA : setB;
    setter(previous => ({ ...previous, [field]: value }));
    setError("");
  }

  return <main className="page complex-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Complex · Số phức</span></div>
      <div className="top-spacer"/>
      <span className="complex-mode-pill">COMPLEX</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 02</span><h1>Tính toán số phức</h1><p>Nhập tọa độ chữ nhật hoặc cực, rồi chọn phép toán.</p></div>
          <div className="matrix-ans-badge">a + bi</div>
        </div>
        <ModeKeyHints mode="Complex"/>
        <div className="matrix-editor-card complex-input-card">
          <div className="matrix-toolbar">
            <div className="matrix-tabs" role="tablist" aria-label="Dạng nhập số phức">
              <button role="tab" aria-selected={inputFormat === "rect"} className={inputFormat === "rect" ? "selected" : ""} onClick={() => changeInputFormat("rect")}>a + bi</button>
              <button role="tab" aria-selected={inputFormat === "polar"} className={inputFormat === "polar" ? "selected" : ""} onClick={() => changeInputFormat("polar")}>r ∠ θ</button>
            </div>
            <div className="vector-toolbar-options"><label>Đơn vị góc <select value={angleUnit} onChange={event => changeAngleUnit(event.target.value as AngleUnit)}><option value="DEG">DEG</option><option value="RAD">RAD</option><option value="GRA">GRA</option></select></label></div>
          </div>
          <div className="complex-input-grid">
            <section className="complex-input-group"><div className="complex-group-heading"><strong>Số phức A</strong><span>{inputFormat === "rect" ? "a + bi" : "r ∠ θ"}</span></div>
              <label><span>{inputFormat === "rect" ? "Phần thực (a)" : "Bán kính (r)"}</span><input value={a.first} inputMode="decimal" onChange={event => updatePair("A", "first", event.target.value)}/></label>
              <label><span>{inputFormat === "rect" ? "Phần ảo (b)" : `Góc (θ · ${angleUnit})`}</span><input value={a.second} inputMode="decimal" onChange={event => updatePair("A", "second", event.target.value)}/></label>
            </section>
            <section className="complex-input-group"><div className="complex-group-heading"><strong>Số phức B</strong><span>{inputFormat === "rect" ? "c + di" : "r ∠ θ"}</span></div>
              <label><span>{inputFormat === "rect" ? "Phần thực (c)" : "Bán kính (r)"}</span><input value={b.first} inputMode="decimal" onChange={event => updatePair("B", "first", event.target.value)}/></label>
              <label><span>{inputFormat === "rect" ? "Phần ảo (d)" : `Góc (θ · ${angleUnit})`}</span><input value={b.second} inputMode="decimal" onChange={event => updatePair("B", "second", event.target.value)}/></label>
            </section>
          </div>
          <div className="matrix-editor-footer"><span>Dữ liệu A và B được lưu tự động trên trình duyệt.</span><button onClick={() => { setA(initial.a); setB(initial.b); setError(""); }}>Đặt lại A, B</button></div>
        </div>
        <div className="matrix-operations-card">
          <div className="operation-heading"><div><span className="eyebrow">TÍNH TOÁN</span><h2>Phép toán số phức</h2></div></div>
          <div className="operation-grid complex-operation-grid">
            <button onClick={() => run("A + B", () => complexAdd(readA(), readB()))}>Cộng <small>A + B</small></button>
            <button onClick={() => run("A − B", () => complexSubtract(readA(), readB()))}>Trừ <small>A − B</small></button>
            <button onClick={() => run("A × B", () => complexMultiply(readA(), readB()))}>Nhân <small>A × B</small></button>
            <button onClick={() => run("A ÷ B", () => complexDivide(readA(), readB()))}>Chia <small>A ÷ B</small></button>
            <button onClick={() => run("Conjg(A)", () => complexConjugate(readA()))}>Liên hợp <small>Conjg(A)</small></button>
            <button onClick={() => run("Abs(A)", () => complexMagnitude(readA()))}>Mô-đun <small>Abs(A)</small></button>
            <button onClick={() => run("Arg(A)", () => complexArgument(readA(), angleUnit))}>Đối số <small>Arg(A)</small></button>
            <button onClick={() => run("ReP(A)", () => readA().re)}>Phần thực <small>ReP(A)</small></button>
            <button onClick={() => run("ImP(A)", () => readA().im)}>Phần ảo <small>ImP(A)</small></button>
            <button onClick={() => run("√A", () => complexSqrt(readA()))}>Căn bậc hai <small>√A</small></button>
            <button onClick={() => run("e^A", () => complexExp(readA()))}>Hàm mũ <small>e^A</small></button>
            <button onClick={() => run("ln(A)", () => complexLog(readA()))}>Logarit tự nhiên <small>ln(A)</small></button>
            <button onClick={() => run("A^B", () => complexPower(readA(), readB()))}>Lũy thừa <small>A^B</small></button>
          </div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{resultLabel}</h2></div><span className="result-symbol">＝</span></div>
        <div className="complex-output-settings"><span>Định dạng kết quả</span><div className="matrix-tabs"><button className={outputFormat === "rect" ? "selected" : ""} onClick={() => setOutputFormat("rect")}>a + bi</button><button className={outputFormat === "polar" ? "selected" : ""} onClick={() => setOutputFormat("polar")}>r ∠ θ</button></div></div>
        <div className="complex-result-value">{result}</div>
        <div className="matrix-result-note"><strong>Ghi nhớ</strong><p>Định dạng chữ nhật và cực dùng chung đơn vị góc DEG/RAD/GRA. Góc kết quả được chuẩn hóa trong miền ±180° hoặc ±200 gon.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Complex workspace</span><span>Rectangular / Polar form</span></footer>
  </main>;
}
