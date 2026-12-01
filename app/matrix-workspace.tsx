"use client";

import { useEffect, useState } from "react";
import { type Matrix, matrixAbsolute, matrixAdd, matrixDeterminant, matrixIdentity, matrixInverse, matrixMultiply, matrixPower, matrixScale, matrixSubtract, matrixTrace, matrixTranspose } from "@/core/modes/matrix";
import { Rational } from "@/core/numeric/rational";

type MatrixName = "MatA" | "MatB" | "MatC" | "MatD";
type StoredMatrices = Record<MatrixName, string[][]>;
const names: MatrixName[] = ["MatA", "MatB", "MatC", "MatD"];
const emptyMatrices = (): StoredMatrices => ({
  MatA: [["0", "0"], ["0", "0"]],
  MatB: [["0", "0"], ["0", "0"]],
  MatC: [["0", "0"], ["0", "0"]],
  MatD: [["0", "0"], ["0", "0"]],
});

function parseMatrix(values: string[][]): Matrix {
  return values.map(row => row.map(value => Rational.fromDecimal(value.trim() || "0")));
}
function formatMatrix(matrix: Matrix): string[][] {
  return matrix.map(row => row.map(value => value.toFractionString()));
}

export default function MatrixWorkspace({ onBack }: { onBack: () => void }) {
  const [matrices, setMatrices] = useState<StoredMatrices>(emptyMatrices);
  const [selected, setSelected] = useState<MatrixName>("MatA");
  const [rightOperand, setRightOperand] = useState<MatrixName>("MatB");
  const [rows, setRows] = useState(2);
  const [columns, setColumns] = useState(2);
  const [matAns, setMatAns] = useState<string[][] | null>(null);
  const [scalarResult, setScalarResult] = useState<string | null>(null);
  const [scalar, setScalar] = useState("2");
  const [power, setPower] = useState("2");
  const [resultLabel, setResultLabel] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-matrices-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { matrices?: Partial<StoredMatrices>; matAns?: string[][] | null };
          const defaults = emptyMatrices();
          const restored = { ...defaults, ...(parsed.matrices ?? {}) };
          setMatrices(restored);
          setMatAns(parsed.matAns ?? null);
          setRows(restored.MatA.length);
          setColumns(restored.MatA[0]?.length ?? 2);
        }
      } catch {
        setMatrices(emptyMatrices());
      } finally {
        setReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-matrices-v1", JSON.stringify({ matrices, matAns }));
  }, [matrices, matAns, ready]);

  const current = matrices[selected];

  function resizeMatrix(name: MatrixName, nextRows: number, nextColumns: number) {
    setMatrices(previous => {
      const old = previous[name];
      const next = Array.from({ length: nextRows }, (_, row) =>
        Array.from({ length: nextColumns }, (_, column) => old[row]?.[column] ?? "0"));
      return { ...previous, [name]: next };
    });
    if (name === selected) { setRows(nextRows); setColumns(nextColumns); }
    setError("");
  }

  function updateCell(row: number, column: number, value: string) {
    setMatrices(previous => ({
      ...previous,
      [selected]: previous[selected].map((line, r) =>
        r === row ? line.map((cell, c) => c === column ? value : cell) : line),
    }));
    setError("");
  }

  function runOperation(label: string, operation: () => Matrix | Rational) {
    try {
      const output = operation();
      if (output instanceof Rational) {
        setResultLabel(label);
        setScalarResult(output.toFractionString());
      } else {
        setResultLabel(label);
        setMatAns(formatMatrix(output));
        setScalarResult(null);
      }
      setError("");
    } catch (cause) {
      setMatAns(null);
      setScalarResult(null);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  function saveAnswer() {
    if (!matAns) return;
    const answerName = window.prompt("Lưu MatAns vào biến nào? Nhập A, B, C hoặc D.");
    if (!answerName) return;
    const target = ({"A":"MatA","B":"MatB","C":"MatC","D":"MatD"} as Record<string, MatrixName>)[answerName.trim().toUpperCase()];
    if (!target) { setError("Chọn A, B, C hoặc D."); return; }
    setMatrices(previous => ({ ...previous, [target]: matAns }));
    setSelected(target);
    setRows(matAns.length);
    setColumns(matAns[0]?.length ?? 1);
  }

  return <main className="page matrix-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Matrix · Ma trận</span></div>
      <div className="top-spacer"/>
      <span className="matrix-mode-pill">MATRIX</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 04</span><h1>Ma trận</h1><p>Nhập dữ liệu, lưu biến ma trận và thực hiện phép tính.</p></div>
          <div className="matrix-ans-badge">MatAns</div>
        </div>
        <div className="matrix-editor-card">
          <div className="matrix-toolbar">
            <div className="matrix-tabs" role="tablist" aria-label="Chọn ma trận">
              {names.map(name => <button key={name} role="tab" aria-selected={selected === name} className={selected === name ? "selected" : ""} onClick={() => {
                setSelected(name); setRows(matrices[name].length); setColumns(matrices[name][0]?.length ?? 1); if (rightOperand === name) setRightOperand(names.find(candidate => candidate !== name) ?? "MatB"); setError("");
              }}>{name}</button>)}
            </div>
            <div className="matrix-dimensions">
              <label>Hàng <select value={rows} onChange={event => { const value = Number(event.target.value); resizeMatrix(selected, value, columns); }} aria-label="Số hàng">{[1,2,3,4].map(value => <option key={value}>{value}</option>)}</select></label>
              <label>Cột <select value={columns} onChange={event => { const value = Number(event.target.value); resizeMatrix(selected, rows, value); }} aria-label="Số cột">{[1,2,3,4].map(value => <option key={value}>{value}</option>)}</select></label>
            </div>
          </div>
          <div className="matrix-grid-wrap">
            <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(58px, 1fr))` }}>
              {current.flatMap((line, row) => line.map((value, column) =>
                <label className="matrix-cell" key={`${selected}-${row}-${column}`}>
                  <span>{row + 1},{column + 1}</span>
                  <input aria-label={`${selected} hàng ${row + 1} cột ${column + 1}`} value={value} inputMode="decimal" onChange={event => updateCell(row, column, event.target.value)} onBlur={() => {
                    try { Rational.fromDecimal(value.trim() || "0"); } catch { setError("Giá trị ô ma trận không hợp lệ."); }
                  }}/>
                </label>
              ))}
            </div>
          </div>
          <div className="matrix-editor-footer"><span>Cho phép số nguyên, số thập phân và số dạng khoa học.</span><button onClick={() => resizeMatrix(selected, rows, columns)}>Áp dụng kích thước</button></div>
        </div>

        <div className="matrix-operations-card">
          <div className="operation-heading"><div><span className="eyebrow">TÍNH TOÁN</span><h2>Phép toán ma trận</h2></div></div>
          <div className="matrix-operand-row"><span>Ma trận hiện tại: <strong>{selected}</strong></span><label>Ma trận thứ hai <select value={rightOperand} onChange={event => setRightOperand(event.target.value as MatrixName)}>{names.filter(name => name !== selected).map(name => <option key={name}>{name}</option>)}</select></label></div>
          <div className="matrix-extra-controls"><label>Hệ số nhân <input value={scalar} onChange={event => setScalar(event.target.value)} inputMode="decimal" /></label><label>Lũy thừa <select value={power} onChange={event => setPower(event.target.value)}><option value="2">2</option><option value="3">3</option><option value="0">0</option><option value="-1">−1</option></select></label></div>\n          <div className="operation-grid">
            <button onClick={() => runOperation(`det(${selected})`, () => matrixDeterminant(parseMatrix(matrices[selected])))}>Định thức <small>det(A)</small></button>
            <button onClick={() => runOperation(`${selected}⁻¹`, () => matrixInverse(parseMatrix(matrices[selected])))}>Ma trận nghịch đảo <small>A⁻¹</small></button>
            <button onClick={() => runOperation(`${selected}ᵀ`, () => matrixTranspose(parseMatrix(matrices[selected])))}>Chuyển vị <small>Trn(A)</small></button>
            <button onClick={() => runOperation(`tr(${selected})`, () => matrixTrace(parseMatrix(matrices[selected])))}>Vết ma trận <small>tr(A)</small></button>
            <button onClick={() => runOperation(`${selected} + ${rightOperand}`, () => matrixAdd(parseMatrix(matrices[selected]), parseMatrix(matrices[rightOperand])))}>Cộng <small>A + B</small></button>
            <button onClick={() => runOperation(`${selected} − ${rightOperand}`, () => matrixSubtract(parseMatrix(matrices[selected]), parseMatrix(matrices[rightOperand])))}>Trừ <small>A − B</small></button>
            <button onClick={() => runOperation(`${selected} × ${rightOperand}`, () => matrixMultiply(parseMatrix(matrices[selected]), parseMatrix(matrices[rightOperand])))}>Nhân <small>A × B</small></button>
            <button onClick={() => runOperation("Identity", () => matrixIdentity(rows))}>Ma trận đơn vị <small>Identity</small></button>\n            <button onClick={() => runOperation(`${selected} × ${scalar}`, () => matrixScale(parseMatrix(matrices[selected]), Rational.fromDecimal(scalar)))}>Nhân vô hướng <small>k × A</small></button>\n            <button onClick={() => runOperation(`${selected}^${power}`, () => matrixPower(parseMatrix(matrices[selected]), Number(power)))}>Lũy thừa <small>Aⁿ</small></button>\n            <button onClick={() => runOperation(`Abs(${selected})`, () => matrixAbsolute(parseMatrix(matrices[selected])))}>Giá trị tuyệt đối <small>Abs(A)</small></button>
          </div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>

      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{resultLabel || "MatAns"}</h2></div><span className="result-symbol">＝</span></div>
        {scalarResult !== null ? <div className="scalar-result">{scalarResult}</div> : matAns ? <>
          <div className="result-matrix" style={{ gridTemplateColumns: `repeat(${matAns[0]?.length ?? 1}, minmax(0, 1fr))` }}>
            {matAns.flatMap((line, row) => line.map((value, column) => <div key={`${row}-${column}`}>{value}</div>))}
          </div>
          <button className="save-answer-button" onClick={saveAnswer}>Lưu kết quả vào MatA–MatD</button>
        </> : <div className="matrix-empty-result"><div>▦</div><strong>Chưa có kết quả</strong><p>Chọn một phép toán để hiển thị kết quả tại đây.</p></div>}
        <div className="matrix-result-note"><strong>Ghi nhớ</strong><p>Ma trận được lưu tự động trên trình duyệt này. MatAns giữ kết quả gần nhất của chế độ ma trận.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Matrix workspace</span><span>Giới hạn kích thước ma trận: 4 × 4</span></footer>
  </main>;
}
