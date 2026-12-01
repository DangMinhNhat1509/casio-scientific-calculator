"use client";

import { useEffect, useState } from "react";
import { type LinearRegression, type SummaryStatistics, linearRegression, summarizeStatistics } from "@/core/modes/statistics";

type StatsType = "one" | "linear";
type DataRow = { x: string; y: string; freq: string };
const emptyRows = (): DataRow[] => Array.from({ length: 4 }, () => ({ x: "", y: "", freq: "1" }));
function parseNumber(value: string): number {
  const number = Number(value.trim());
  if (!value.trim() || !Number.isFinite(number)) throw new RangeError("Data ERROR");
  return number;
}
function parseFrequency(value: string): number {
  if (!value.trim()) return 1;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 0) throw new RangeError("Data ERROR");
  return number;
}
function fmt(value: number): string {
  if (!Number.isFinite(value)) return "Math ERROR";
  return Number(value.toPrecision(11)).toString();
}
const statItems: { key: keyof SummaryStatistics; label: string }[] = [
  { key: "count", label: "n" }, { key: "sum", label: "Σx" }, { key: "sumSquares", label: "Σx²" },
  { key: "mean", label: "x̄" }, { key: "populationStdDev", label: "σx" }, { key: "sampleStdDev", label: "sx" },
  { key: "minimum", label: "min(x)" }, { key: "firstQuartile", label: "Q1" }, { key: "median", label: "Med" },
  { key: "thirdQuartile", label: "Q3" }, { key: "maximum", label: "max(x)" },
];

export default function StatisticsWorkspace({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<StatsType>("one");
  const [rows, setRows] = useState<DataRow[]>(emptyRows);
  const [frequencyEnabled, setFrequencyEnabled] = useState(true);
  const [summaryX, setSummaryX] = useState<SummaryStatistics | null>(null);
  const [summaryY, setSummaryY] = useState<SummaryStatistics | null>(null);
  const [regression, setRegression] = useState<LinearRegression | null>(null);
  const [predictXInput, setPredictXInput] = useState("5");
  const [predictYInput, setPredictYInput] = useState("11");
  const [prediction, setPrediction] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-statistics-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { type?: StatsType; rows?: DataRow[]; frequencyEnabled?: boolean };
          setType(parsed.type ?? "one");
          setRows(parsed.rows?.length ? parsed.rows : emptyRows());
          setFrequencyEnabled(parsed.frequencyEnabled ?? true);
        }
      } catch { setRows(emptyRows()); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-statistics-v1", JSON.stringify({ type, rows, frequencyEnabled }));
  }, [type, rows, frequencyEnabled, ready]);

  function clearResults() {
    setSummaryX(null); setSummaryY(null); setRegression(null); setPrediction(""); setError("");
  }
  function updateRow(index: number, field: keyof DataRow, value: string) {
    setRows(previous => previous.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
    clearResults();
  }
  function calculate() {
    try {
      if (rows.length > rowLimit) throw new RangeError("Data ERROR");
      const usedRows = rows.filter(row => type === "one" ? row.x.trim() !== "" : row.x.trim() !== "" || row.y.trim() !== "");
      if (!usedRows.length) throw new RangeError("Data ERROR");
      if (type === "linear" && usedRows.some(row => !row.x.trim() || !row.y.trim())) throw new RangeError("Data ERROR");
      const x = usedRows.map(row => parseNumber(row.x));
      const frequencies = frequencyEnabled ? usedRows.map(row => parseFrequency(row.freq)) : usedRows.map(() => 1);
      const nextX = summarizeStatistics(x, frequencies);
      setSummaryX(nextX);
      if (type === "linear") {
        const y = usedRows.map(row => parseNumber(row.y));
        setSummaryY(summarizeStatistics(y, frequencies));
        setRegression(linearRegression(x, y, frequencies));
      } else {
        setSummaryY(null); setRegression(null);
      }
      setPrediction(""); setError("");
    } catch (cause) {
      setSummaryX(null); setSummaryY(null); setRegression(null);
      setError(cause instanceof Error ? cause.message : "Data ERROR");
    }
  }

  function predictY() {
    if (!regression) return;
    try {
      const x = parseNumber(predictXInput);
      setPrediction(`ŷ = ${fmt(regression.intercept + regression.slope * x)}`);
      setError("");
    } catch { setError("Data ERROR"); }
  }
  function predictX() {
    if (!regression) return;
    try {
      if (regression.slope === 0) throw new RangeError("Math ERROR");
      const y = parseNumber(predictYInput);
      setPrediction(`x̂ = ${fmt((y - regression.intercept) / regression.slope)}`);
      setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Math ERROR"); }
  }

  const rowLimit = type === "one" ? (frequencyEnabled ? 80 : 160) : (frequencyEnabled ? 53 : 80);
  const columns = type === "one" ? (frequencyEnabled ? "minmax(0,1fr) 90px 32px" : "minmax(0,1fr) 32px") : (frequencyEnabled ? "minmax(0,1fr) minmax(0,1fr) 90px 32px" : "minmax(0,1fr) minmax(0,1fr) 32px");

  return <main className="page statistics-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Statistics · Thống kê</span></div>
      <div className="top-spacer"/>
      <span className="statistics-mode-pill">STAT</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row">
          <div><span className="eyebrow">CHẾ ĐỘ 06</span><h1>Thống kê</h1><p>Nhập dữ liệu mẫu, tần số và tính các đại lượng thống kê.</p></div>
          <button className="matrix-ans-badge stats-freq-toggle" onClick={() => { setFrequencyEnabled(value => !value); clearResults(); }}>Freq {frequencyEnabled ? "ON" : "OFF"}</button>
        </div>
        <div className="matrix-editor-card">
          <div className="stats-type-tabs">
            <button className={type === "one" ? "selected" : ""} onClick={() => { setType("one"); clearResults(); }}>1-Variable <small>Biến đơn</small></button>
            <button className={type === "linear" ? "selected" : ""} onClick={() => { setType("linear"); clearResults(); }}>y = a + bx <small>Hồi quy tuyến tính</small></button>
          </div>
          <div className="stats-data-heading" style={{ gridTemplateColumns: columns }}>
            <span>X</span>{type === "linear" && <span>Y</span>}{frequencyEnabled && <span>Freq</span>}<span/>
          </div>
          <div className="stats-data-list">
            {rows.map((row, index) => <div className="stats-data-row" style={{ gridTemplateColumns: columns }} key={index}>
              <input aria-label={`X hàng ${index + 1}`} value={row.x} inputMode="decimal" onChange={event => updateRow(index, "x", event.target.value)}/>
              {type === "linear" && <input aria-label={`Y hàng ${index + 1}`} value={row.y} inputMode="decimal" onChange={event => updateRow(index, "y", event.target.value)}/>}
              {frequencyEnabled && <input aria-label={`Freq hàng ${index + 1}`} value={row.freq} inputMode="numeric" onChange={event => updateRow(index, "freq", event.target.value)}/>}
              <button className="stats-remove-row" aria-label={`Xóa hàng ${index + 1}`} onClick={() => { setRows(previous => previous.length > 1 ? previous.filter((_, rowIndex) => rowIndex !== index) : emptyRows()); clearResults(); }}>×</button>
            </div>)}
          </div>
          <div className="stats-editor-footer"><span>{rows.length}/{rowLimit} dòng · {frequencyEnabled ? "Freq bật" : "Freq tắt"}</span><div><button disabled={rows.length >= rowLimit} onClick={() => { setRows(previous => [...previous, { x: "", y: "", freq: "1" }]); clearResults(); }}>+ Thêm dòng</button><button onClick={() => { setRows(emptyRows()); clearResults(); }}>Xóa dữ liệu</button></div></div>
          <div className="stats-calculate-row"><button onClick={calculate}>Tính thống kê</button><span>{type === "one" ? "Σx · x̄ · σx · sx · Q1 · Med · Q3" : "Thống kê 2 biến và hồi quy tuyến tính"}</span></div>
        </div>
        {type === "linear" && regression && <div className="matrix-operations-card stats-prediction-card">
          <div className="operation-heading"><div><span className="eyebrow">ƯỚC LƯỢNG HỒI QUY</span><h2>Dự đoán từ phương trình y = a + bx</h2></div></div>
          <div className="stats-prediction-row"><label>Nhập x<input value={predictXInput} onChange={event => setPredictXInput(event.target.value)}/></label><button onClick={predictY}>Tính ŷ</button><label>Nhập y<input value={predictYInput} onChange={event => setPredictYInput(event.target.value)}/></label><button onClick={predictX}>Tính x̂</button></div>
          {prediction && <p className="stats-prediction-result">{prediction}</p>}
        </div>}
        {error && <p className="matrix-error" role="alert">{error}</p>}
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{type === "one" ? "1-Variable Calc" : "Regression Calc"}</h2></div><span className="result-symbol">Σ</span></div>
        {summaryX ? <div className="stats-result-content">
          <h3>{type === "one" ? "Thống kê mẫu X" : "Thống kê X"}</h3>
          <div className="stats-result-list">{statItems.map(item => <div key={item.key}><span>{item.label}</span><strong>{fmt(summaryX[item.key])}</strong></div>)}</div>
          {summaryY && <><h3>Thống kê Y</h3><div className="stats-result-list">{statItems.map(item => <div key={item.key}><span>{item.label.replaceAll("x", "y").replace("Σy²","Σy²")}</span><strong>{fmt(summaryY[item.key])}</strong></div>)}</div></>}
          {regression && <><h3>Hệ số hồi quy</h3><div className="stats-result-list">{[
            ["a · Hệ số chặn", regression.intercept], ["b · Độ dốc", regression.slope], ["r · Tương quan", regression.correlation], ["r² · Xác định", regression.determination],
          ].map(([label, value]) => <div key={String(label)}><span>{label}</span><strong>{fmt(Number(value))}</strong></div>)}</div></>}
        </div> : <div className="matrix-empty-result"><div>Σ</div><strong>Chưa có dữ liệu kết quả</strong><p>Nhập dữ liệu vào bảng rồi nhấn Tính thống kê.</p></div>}
        <div className="matrix-result-note"><strong>Ghi nhớ</strong><p>Freq {frequencyEnabled ? "bật" : "tắt"}. Giới hạn: 1 biến {frequencyEnabled ? "80" : "160"} dòng; 2 biến {frequencyEnabled ? "53" : "80"} dòng.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Statistics workspace</span><span>1-Variable · Linear Regression</span></footer>
  </main>;
}
