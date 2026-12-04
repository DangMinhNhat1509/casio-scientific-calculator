"use client";

import { useState } from "react";
import { type NumberFormatMode } from "@/core/number-format";
import { DISPLAY_MODES, type DisplayMode } from "@/core/display-mode";

const modes: { value: NumberFormatMode; label: string; description: string }[] = [
  { value: "NORM1", label: "Norm 1", description: "Dạng thường, chuyển sang khoa học dưới 10⁻²" },
  { value: "NORM2", label: "Norm 2", description: "Dạng thường, chuyển sang khoa học dưới 10⁻⁹" },
  { value: "FIX", label: "Fix", description: "Cố định số chữ số thập phân" },
  { value: "SCI", label: "Sci", description: "Ký pháp khoa học với số chữ số có nghĩa" },
];
export default function SetupPanel({
  initialMode,
  initialDigits,
  initialDisplayMode,
  onClose,
  onApply,
}: {
  initialMode: NumberFormatMode;
  initialDigits: number;
  initialDisplayMode: DisplayMode;
  onClose: () => void;
  onApply: (mode: NumberFormatMode, digits: number, displayMode: DisplayMode) => void;
}) {
  const [mode, setMode] = useState<NumberFormatMode>(initialMode);
  const [digits, setDigits] = useState(String(initialDigits));
  const [displayMode, setDisplayMode] = useState<DisplayMode>(initialDisplayMode);
  const precision = Math.max(0, Math.min(9, Number(digits) || 0));

  return <div className="setup-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="setup-panel" role="dialog" aria-modal="true" aria-labelledby="setup-panel-title" onClick={event => event.stopPropagation()}>
      <header className="setup-panel-header"><div><span className="eyebrow">SYSTEM · SETUP</span><h2 id="setup-panel-title">Cài đặt hiển thị</h2><p>Thiết lập cách trình bày kết quả số.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="setup-panel-body">
        <span className="setup-panel-label">Input/Output · Kiểu nhập và kết quả</span>
        <div className="setup-mode-list">
          {DISPLAY_MODES.map(item => <button key={item.value} className={displayMode === item.value ? "selected" : ""} onClick={() => setDisplayMode(item.value)}>
            <strong>{item.label}</strong><small>{item.description}</small>
          </button>)}
        </div>
        <span className="setup-panel-label">Number Format · Định dạng số</span>
        <div className="setup-mode-list">
          {modes.map(item => <button key={item.value} className={mode === item.value ? "selected" : ""} onClick={() => setMode(item.value)}>
            <strong>{item.label}</strong><small>{item.description}</small>
          </button>)}
        </div>
        {(mode === "FIX" || mode === "SCI") && <label className="setup-digits-field">{mode === "FIX" ? "Số chữ số thập phân" : "Số chữ số có nghĩa sau dấu thập phân"}
          <select value={digits} onChange={event => setDigits(event.target.value)}>{Array.from({ length: 10 }, (_, index) => <option key={index} value={String(index)}>{index}</option>)}</select>
        </label>}
        <div className="setup-preview"><span>XEM TRƯỚC · 12345.6789</span><strong>{mode === "FIX" ? (12345.6789).toFixed(precision) : mode === "SCI" ? (12345.6789).toExponential(precision) : Number((12345.6789).toPrecision(12)).toString()}</strong></div>
      </div>
      <footer className="setup-panel-footer"><button onClick={onClose}>Hủy</button><button className="primary" onClick={() => onApply(mode, precision, displayMode)}>Áp dụng</button></footer>
    </section>
  </div>;
}
