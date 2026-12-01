"use client";

import { useState } from "react";
import { formatResult } from "@/core/evaluate";
import { formatSexagesimal, fromSexagesimal, toSexagesimal } from "@/core/modes/sexagesimal";

type ConversionMode = "decimal-to-dms" | "dms-to-decimal";
export default function SexagesimalConversionPanel({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<ConversionMode>("decimal-to-dms");
  const [decimal, setDecimal] = useState("2.255");
  const [degrees, setDegrees] = useState("2");
  const [minutes, setMinutes] = useState("15");
  const [seconds, setSeconds] = useState("18");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function calculate() {
    try {
      if (mode === "decimal-to-dms") {
        if (!decimal.trim()) throw new RangeError("Data ERROR");
        const value = Number(decimal);
        if (!Number.isFinite(value)) throw new RangeError("Data ERROR");
        const converted = toSexagesimal(value);
        setResult(formatSexagesimal(converted));
      } else {
        if (![degrees, minutes, seconds].every(value => value.trim() !== "")) throw new RangeError("Data ERROR");
        const converted = fromSexagesimal(Number(degrees), Number(minutes), Number(seconds));
        setResult(formatResult(converted) + "°");
      }
      setError("");
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <div className="sexagesimal-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="sexagesimal-panel" role="dialog" aria-modal="true" aria-labelledby="sexagesimal-title" onClick={event => event.stopPropagation()}>
      <header className="sexagesimal-panel-header"><div><span className="eyebrow">CALCULATE · ANGLE</span><h2 id="sexagesimal-title">Độ · Phút · Giây</h2><p>Chuyển đổi giữa độ thập phân và hệ lục thập phân.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="sexagesimal-panel-tabs">
        <button className={mode === "decimal-to-dms" ? "selected" : ""} onClick={() => { setMode("decimal-to-dms"); setResult(""); setError(""); }}><strong>° → °′″</strong><small>Độ thập phân sang DMS</small></button>
        <button className={mode === "dms-to-decimal" ? "selected" : ""} onClick={() => { setMode("dms-to-decimal"); setResult(""); setError(""); }}><strong>°′″ → °</strong><small>DMS sang độ thập phân</small></button>
      </div>
      <div className="sexagesimal-panel-body">
        {mode === "decimal-to-dms" ? <label className="sexagesimal-field">Góc thập phân · độ<input value={decimal} onChange={event => { setDecimal(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label> :
          <div className="sexagesimal-input-grid">
            <label className="sexagesimal-field">Độ<input value={degrees} onChange={event => { setDegrees(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
            <label className="sexagesimal-field">Phút<input value={minutes} onChange={event => { setMinutes(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
            <label className="sexagesimal-field">Giây<input value={seconds} onChange={event => { setSeconds(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
          </div>}
        <p className="sexagesimal-panel-hint">Giây được làm tròn đến 0,01″. Phút và giây phải nằm trong khoảng từ 0 đến dưới 60.</p>
        <button className="sexagesimal-panel-submit" onClick={calculate}>Chuyển đổi</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="sexagesimal-panel-result"><span>KẾT QUẢ</span><strong>{result}</strong></div>}
      </div>
      <footer className="sexagesimal-panel-footer"><span>fx-580VN X · DMS</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
