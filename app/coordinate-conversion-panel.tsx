"use client";

import { useState } from "react";
import { type AngleUnit, formatResult } from "@/core/evaluate";
import { type CoordinateOperation, type RectangularCoordinates, type PolarCoordinates, toPolar, toRectangular } from "@/core/modes/coordinates";
export default function CoordinateConversionPanel({
  initialOperation,
  angleUnit,
  onClose,
  onStore,
}: {
  initialOperation: CoordinateOperation;
  angleUnit: AngleUnit;
  onClose: () => void;
  onStore: (x: number, y: number) => void;
}) {
  const [operation, setOperation] = useState<CoordinateOperation>(initialOperation);
  const [first, setFirst] = useState(operation === "pol" ? "3" : "5");
  const [second, setSecond] = useState(operation === "pol" ? "4" : "53.1301023542");
  const [angle, setAngle] = useState<AngleUnit>(angleUnit);
  const [result, setResult] = useState<PolarCoordinates | RectangularCoordinates | null>(null);
  const [error, setError] = useState("");

  function changeOperation(value: CoordinateOperation) {
    setOperation(value);
    setFirst(value === "pol" ? "3" : "5");
    setSecond(value === "pol" ? "4" : "53.1301023542");
    setResult(null);
    setError("");
  }
  function calculate() {
    try {
      if (!first.trim() || !second.trim()) throw new RangeError("Data ERROR");
      const a = Number(first), b = Number(second);
      if (!Number.isFinite(a) || !Number.isFinite(b)) throw new RangeError("Data ERROR");
      setResult(operation === "pol" ? toPolar(a, b, angle) : toRectangular(a, b, angle));
      setError("");
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  const firstLabel = operation === "pol" ? "X · Hoành độ" : "r · Bán kính";
  const secondLabel = operation === "pol" ? "Y · Tung độ" : "θ · Góc";

  return <div className="coordinate-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="coordinate-panel" role="dialog" aria-modal="true" aria-labelledby="coordinate-panel-title" onClick={event => event.stopPropagation()}>
      <header className="coordinate-panel-header"><div><span className="eyebrow">CALCULATE · COORDINATES</span><h2 id="coordinate-panel-title">Chuyển đổi tọa độ</h2><p>Chuyển giữa hệ tọa độ chữ nhật và tọa độ cực.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="coordinate-panel-tabs">
        <button className={operation === "pol" ? "selected" : ""} onClick={() => changeOperation("pol")}><strong>Pol(X, Y)</strong><small>Chữ nhật → Cực</small></button>
        <button className={operation === "rec" ? "selected" : ""} onClick={() => changeOperation("rec")}><strong>Rec(r, θ)</strong><small>Cực → Chữ nhật</small></button>
      </div>
      <div className="coordinate-panel-body">
        <div className="coordinate-input-grid">
          <label>{firstLabel}<input value={first} onChange={event => { setFirst(event.target.value); setResult(null); setError(""); }} inputMode="decimal"/></label>
          <label>{secondLabel}<input value={second} onChange={event => { setSecond(event.target.value); setResult(null); setError(""); }} inputMode="decimal"/></label>
        </div>
        <label className="coordinate-angle-field">Đơn vị góc<select value={angle} onChange={event => { setAngle(event.target.value as AngleUnit); setResult(null); setError(""); }}><option value="DEG">DEG</option><option value="RAD">RAD</option><option value="GRA">GRA</option></select></label>
        <p className="coordinate-panel-hint">{operation === "pol" ? "Kết quả r và θ được lưu lần lượt vào biến X và Y." : "Kết quả x và y được lưu lần lượt vào biến X và Y."}</p>
        <button className="coordinate-panel-submit" onClick={calculate}>Chuyển đổi</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="coordinate-panel-result">
          {operation === "pol" ? <><div><span>r · Bán kính</span><strong>{formatResult((result as PolarCoordinates).radius)}</strong></div><div><span>θ · Góc</span><strong>{formatResult((result as PolarCoordinates).angle)} {angle === "DEG" ? "°" : angle === "RAD" ? "rad" : "gon"}</strong></div></> :
            <><div><span>X · Hoành độ</span><strong>{formatResult((result as RectangularCoordinates).x)}</strong></div><div><span>Y · Tung độ</span><strong>{formatResult((result as RectangularCoordinates).y)}</strong></div></>}
          <button onClick={() => onStore(operation === "pol" ? (result as PolarCoordinates).radius : (result as RectangularCoordinates).x,
            operation === "pol" ? (result as PolarCoordinates).angle : (result as RectangularCoordinates).y)}>Lưu vào X, Y</button>
        </div>}
      </div>
      <footer className="coordinate-panel-footer"><span>fx-580VN X · Pol / Rec</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
