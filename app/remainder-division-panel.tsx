"use client";

import { useState } from "react";
import { parseMemoryValue } from "@/core/memory";
import { divideWithRemainder } from "@/core/modes/remainder";

export default function RemainderDivisionPanel({
  initialDividend,
  onClose,
  onComplete,
}: {
  initialDividend: string;
  onClose: () => void;
  onComplete: (display: string, answer: string, remainder: string | undefined, dividend: string, divisor: string) => void;
}) {
  const [dividend, setDividend] = useState(initialDividend || "5");
  const [divisor, setDivisor] = useState("2");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
  const [remainder, setRemainder] = useState<string | undefined>();

  function calculate() {
    try {
      if (!dividend.trim() || !divisor.trim()) throw new RangeError("Data ERROR");
      const a = parseMemoryValue(dividend);
      const b = parseMemoryValue(divisor);
      const calculated = divideWithRemainder(a, b);
      if (calculated.hasRemainder) {
        const q = calculated.quotient.toFractionString();
        const r = calculated.remainder.toFractionString();
        setAnswer(q); setRemainder(r); setResult(`${q} R ${r}`);
      } else {
        const value = calculated.result.toFractionString();
        setAnswer(value); setRemainder(undefined); setResult(value);
      }
      setError("");
    } catch (cause) {
      setResult(""); setAnswer(""); setRemainder(undefined);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <div className="remainder-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="remainder-panel" role="dialog" aria-modal="true" aria-labelledby="remainder-panel-title" onClick={event => event.stopPropagation()}>
      <header className="remainder-panel-header"><div><span className="eyebrow">CALCULATE · DIVISION</span><h2 id="remainder-panel-title">Chia có dư · ÷R</h2><p>Hiển thị thương và số dư theo quy tắc fx-580VN X.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="remainder-panel-body">
        <div className="remainder-input-grid">
          <label>Số bị chia<input value={dividend} onChange={event => { setDividend(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
          <label>Số chia<input value={divisor} onChange={event => { setDivisor(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
        </div>
        <p className="remainder-panel-hint">Chế độ ÷R áp dụng cho số dương trong giới hạn máy khi thương nguyên dương và số dư dương. Các trường hợp còn lại tự chuyển sang phép chia thông thường.</p>
        <button className="remainder-panel-submit" onClick={calculate}>Tính ÷R</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="remainder-panel-result"><span>KẾT QUẢ</span><strong>{result}</strong>{remainder !== undefined && <small>Thương lưu vào E = {answer} · Số dư lưu vào F = {remainder}</small>}
          <button onClick={() => onComplete(result, answer, remainder, dividend, divisor)}>Dùng kết quả</button>
        </div>}
      </div>
      <footer className="remainder-panel-footer"><span>fx-580VN X · ÷R</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
