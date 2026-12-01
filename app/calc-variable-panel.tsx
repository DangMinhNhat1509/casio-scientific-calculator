"use client";

import { useMemo, useState } from "react";
import { type AngleUnit } from "@/core/evaluate";
import { calculateExpression } from "@/core/evaluator/calculate";
import {
  type MemoryState, extractExpressionVariables, parseMemoryValue,
  storeMemoryValue, toExactMemory,
} from "@/core/memory";

export default function CalcVariablePanel({
  expression,
  angleUnit,
  memory,
  answerMemory,
  previousAnswer,
  onClose,
  onCalculate,
}: {
  expression: string;
  angleUnit: AngleUnit;
  memory: MemoryState;
  answerMemory: string;
  previousAnswer: string;
  onClose: () => void;
  onCalculate: (result: string, memory: MemoryState) => void;
}) {
  const variables = useMemo(() => extractExpressionVariables(expression), [expression]);
  const [values, setValues] = useState<Partial<Record<keyof MemoryState, string>>>(() =>
    Object.fromEntries(variables.map(variable => [variable, memory[variable]])),
  );
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  function calculate() {
    try {
      let nextMemory = memory;
      const exactVariables = toExactMemory(memory, answerMemory, previousAnswer);
      for (const variable of variables) {
        const source = values[variable] ?? memory[variable];
        if (!source?.trim()) throw new RangeError("Data ERROR");
        const exact = parseMemoryValue(source);
        exactVariables[variable] = exact;
        nextMemory = storeMemoryValue(nextMemory, variable, exact.toFractionString());
      }
      const output = calculateExpression(expression, angleUnit, exactVariables);
      setResult(output);
      setError("");
      onCalculate(output, nextMemory);
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <div className="calc-variable-backdrop" role="presentation" onClick={onClose}>
    <section className="calc-variable-panel" role="dialog" aria-modal="true" aria-labelledby="calc-variable-title" onClick={event => event.stopPropagation()}>
      <header className="calc-variable-header"><div><span className="eyebrow">CALCULATE · SUBSTITUTE</span><h2 id="calc-variable-title">CALC · Thay giá trị biến</h2><p>Nhập giá trị cho các biến trong biểu thức rồi tính kết quả.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="calc-variable-expression">{expression || "—"}</div>
      <div className="calc-variable-body">
        {variables.length ? <div className="calc-variable-grid">
          {variables.map(variable => <label key={variable}><span>{variable.toUpperCase()}</span><input value={values[variable] ?? memory[variable]} onChange={event => { setValues(current => ({ ...current, [variable]: event.target.value })); setResult(""); setError(""); }} inputMode="decimal"/></label>)}
        </div> : <div className="calc-variable-empty">Biểu thức không chứa biến. Nhấn Tính để đánh giá biểu thức hiện tại.</div>}
        <div className="calc-variable-memory"><span>Ans = {answerMemory}</span><span>PreAns = {previousAnswer}</span></div>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {result && <div className="calc-variable-result"><span>KẾT QUẢ</span><strong>{result}</strong></div>}
        <div className="calc-variable-actions"><button className="secondary" onClick={onClose}>Hủy</button><button className="primary" onClick={calculate}>Tính</button></div>
      </div>
      <footer className="calc-variable-footer"><span>Giá trị biến được lưu vào bộ nhớ sau khi tính.</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
