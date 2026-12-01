"use client";

import { useState } from "react";
import { type AngleUnit } from "@/core/evaluate";
import {
  type CalculusOperation, differentiate, formatCalculusResult,
  integrate, product, summation,
} from "@/core/modes/calculus";

const operations: { value: CalculusOperation; label: string; description: string }[] = [
  { value: "differentiate", label: "d/dx · Vi phân", description: "Đạo hàm gần đúng tại một điểm" },
  { value: "integrate", label: "∫ · Tích phân", description: "Tích phân xác định trên một khoảng" },
  { value: "summation", label: "Σ · Tổng", description: "Tổng f(x) từ a đến b" },
  { value: "product", label: "Π · Tích", description: "Tích f(x) từ a đến b" },
];

export default function FunctionCalculations({
  initialOperation,
  angleUnit,
  onClose,
}: {
  initialOperation: CalculusOperation;
  angleUnit: AngleUnit;
  onClose: () => void;
}) {
  const [operation, setOperation] = useState<CalculusOperation>(initialOperation);
  const [expression, setExpression] = useState("x^2");
  const [point, setPoint] = useState("2");
  const [lower, setLower] = useState("1");
  const [upper, setUpper] = useState("5");
  const [tolerance, setTolerance] = useState("0.00001");
  const [angle, setAngle] = useState<AngleUnit>(angleUnit);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const isPointOperation = operation === "differentiate";
  const isIntegration = operation === "integrate";
  const isRangeOperation = operation === "summation" || operation === "product";

  function calculate() {
    try {
      if (!expression.trim()) throw new RangeError("Data ERROR");
      let value: string;
      if (isPointOperation) {
        const at = Number(point);
        if (!point.trim() || !Number.isFinite(at)) throw new RangeError("Data ERROR");
        value = formatCalculusResult(differentiate(expression, at, angle));
      } else {
        const start = Number(lower);
        const end = Number(upper);
        if (!lower.trim() || !upper.trim() || !Number.isFinite(start) || !Number.isFinite(end)) {
          throw new RangeError("Data ERROR");
        }
        if (isIntegration) {
          const tol = tolerance.trim() ? Number(tolerance) : 1e-5;
          value = formatCalculusResult(integrate(expression, start, end, angle, tol));
        } else if (operation === "summation") {
          value = summation(expression, start, end, angle);
        } else {
          value = product(expression, start, end, angle);
        }
      }
      setResult(value);
      setError("");
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  const selected = operations.find(item => item.value === operation)!;

  return <div className="function-calculations-backdrop" role="presentation" onClick={onClose}>
    <section className="function-calculations-panel" role="dialog" aria-modal="true" aria-labelledby="function-calculations-title" onClick={event => event.stopPropagation()}>
      <header className="function-calculations-header">
        <div><span className="eyebrow">CALCULATE · FUNCTION</span><h2 id="function-calculations-title">Phép tính hàm</h2><p>Vi phân, tích phân, tổng và tích theo biến x.</p></div>
        <button onClick={onClose} aria-label="Đóng">×</button>
      </header>
      <div className="function-calculations-tabs">
        {operations.map(item => <button key={item.value} className={operation === item.value ? "selected" : ""} onClick={() => { setOperation(item.value); setResult(""); setError(""); }}>
          <strong>{item.label}</strong><small>{item.description}</small>
        </button>)}
      </div>
      <div className="function-calculations-body">
        <div className="function-calculations-formula"><span>f(x) =</span><input value={expression} onChange={event => { setExpression(event.target.value); setResult(""); setError(""); }} spellCheck={false} placeholder="x^2 + sin(x)"/></div>
        {isPointOperation ? <label className="function-calculations-field">Điểm lấy đạo hàm · x = <input value={point} onChange={event => { setPoint(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label> :
          <div className="function-calculations-range">
            <label className="function-calculations-field">Cận dưới · a<input value={lower} onChange={event => { setLower(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
            <label className="function-calculations-field">Cận trên · b<input value={upper} onChange={event => { setUpper(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>
          </div>}
        {isIntegration && <label className="function-calculations-field">Dung sai · tol<input value={tolerance} onChange={event => { setTolerance(event.target.value); setResult(""); setError(""); }} inputMode="decimal"/></label>}
        <label className="function-calculations-field">Đơn vị góc<select value={angle} onChange={event => { setAngle(event.target.value as AngleUnit); setResult(""); setError(""); }}><option value="RAD">RAD</option><option value="DEG">DEG</option><option value="GRA">GRA</option></select></label>
        <p className="function-calculations-hint">{selected.description}. {isIntegration ? "Dung sai mặc định 1×10⁻⁵; nên chọn RAD hoặc GRA khi f(x) có hàm lượng giác." : isPointOperation ? "Dùng xấp xỉ sai phân trung tâm 5 điểm." : isRangeOperation ? "a và b phải là số nguyên; Σ cho phép cận âm, Π yêu cầu a ≥ 0." : ""}</p>
        <button className="function-calculations-submit" onClick={calculate}>Tính kết quả</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="function-calculations-result"><span>KẾT QUẢ</span><strong>{result}</strong></div>}
      </div>
      <footer className="function-calculations-footer"><span>fx-580VN X · Function Calculations</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
