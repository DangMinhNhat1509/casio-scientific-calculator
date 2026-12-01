"use client";

import { useEffect, useState } from "react";
import { binomialCdf, binomialPmf, inverseNormal, normalCdf, normalPdf, poissonCdf, poissonPmf } from "@/core/modes/distribution";

type DistributionType = "normal-pd" | "normal-cd" | "inverse-normal" | "binomial-pd" | "binomial-cd" | "poisson-pd" | "poisson-cd";
type DistributionResult = { x: string; value: string };
const types: { value: DistributionType; label: string; name: string }[] = [
  { value: "normal-pd", label: "Normal PD", name: "Mật độ xác suất chuẩn" },
  { value: "normal-cd", label: "Normal CD", name: "Phân phối tích lũy chuẩn" },
  { value: "inverse-normal", label: "Inverse Normal", name: "Phân phối chuẩn nghịch đảo" },
  { value: "binomial-pd", label: "Binomial PD", name: "Xác suất nhị thức" },
  { value: "binomial-cd", label: "Binomial CD", name: "Phân phối tích lũy nhị thức" },
  { value: "poisson-pd", label: "Poisson PD", name: "Xác suất Poisson" },
  { value: "poisson-cd", label: "Poisson CD", name: "Phân phối tích lũy Poisson" },
];
function numberValue(value: string): number {
  const parsed = Number(value.trim());
  if (!value.trim() || !Number.isFinite(parsed)) throw new RangeError("Data ERROR");
  return parsed;
}
function integerValue(value: string): number {
  const parsed = numberValue(value);
  if (!Number.isInteger(parsed)) throw new RangeError("Data ERROR");
  return parsed;
}
function formatValue(value: number): string {
  if (!Number.isFinite(value)) throw new RangeError("Math ERROR");
  return Number(value.toPrecision(10)).toString();
}

export default function DistributionWorkspace({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<DistributionType>("normal-pd");
  const [listMode, setListMode] = useState(false);
  const [xValues, setXValues] = useState(["36"]);
  const [lower, setLower] = useState("34");
  const [upper, setUpper] = useState("38");
  const [sigma, setSigma] = useState("2");
  const [mean, setMean] = useState("35");
  const [area, setArea] = useState("0.95");
  const [n, setN] = useState("15");
  const [probability, setProbability] = useState("0.6");
  const [lambda, setLambda] = useState("2");
  const [results, setResults] = useState<DistributionResult[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-distribution-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<{ type: DistributionType; listMode: boolean; xValues: string[]; lower: string; upper: string; sigma: string; mean: string; area: string; n: string; probability: string; lambda: string }>;
          setType(parsed.type ?? "normal-pd"); setListMode(parsed.listMode ?? false);
          setXValues(parsed.xValues?.length ? parsed.xValues : ["36"]);
          setLower(parsed.lower ?? "34"); setUpper(parsed.upper ?? "38");
          setSigma(parsed.sigma ?? "2"); setMean(parsed.mean ?? "35");
          setArea(parsed.area ?? "0.95"); setN(parsed.n ?? "15");
          setProbability(parsed.probability ?? "0.6"); setLambda(parsed.lambda ?? "2");
        }
      } catch { setXValues(["36"]); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem("fx580vnx-distribution-v1", JSON.stringify({ type, listMode, xValues, lower, upper, sigma, mean, area, n, probability, lambda }));
  }, [type, listMode, xValues, lower, upper, sigma, mean, area, n, probability, lambda, ready]);

  const usesXList = type.startsWith("binomial") || type.startsWith("poisson");
  const currentType = types.find(item => item.value === type)!;

  function calculate() {
    try {
      const sd = numberValue(sigma);
      const mu = numberValue(mean);
      if (type === "normal-pd") {
        const x = numberValue(xValues[0] ?? "");
        setResults([{ x: formatValue(x), value: formatValue(normalPdf(x, mu, sd)) }]);
      } else if (type === "normal-cd") {
        const lo = numberValue(lower), hi = numberValue(upper);
        setResults([{ x: `[${formatValue(lo)}, ${formatValue(hi)}]`, value: formatValue(normalCdf(lo, hi, mu, sd)) }]);
      } else if (type === "inverse-normal") {
        const p = numberValue(area);
        setResults([{ x: `Area=${formatValue(p)}`, value: formatValue(inverseNormal(p, mu, sd)) }]);
      } else if (type.startsWith("binomial")) {
        const trials = integerValue(n), p = numberValue(probability);
        if (trials < 0 || trials > 10000 || p < 0 || p > 1) throw new RangeError("Math ERROR");
        const values = listMode ? xValues.filter(value => value.trim() !== "") : [xValues[0] ?? ""];
        if (!values.length || values.length > 45) throw new RangeError("Data ERROR");
        setResults(values.map(value => {
          try {
            const x = integerValue(value);
            const result = type === "binomial-pd" ? binomialPmf(trials, p, x) : binomialCdf(trials, p, x);
            return { x: String(x), value: formatValue(result) };
          } catch { return { x: value, value: "ERROR" }; }
        }));
      } else {
        const rate = numberValue(lambda);
        if (rate < 0 || rate > 1_000_000) throw new RangeError("Math ERROR");
        const values = listMode ? xValues.filter(value => value.trim() !== "") : [xValues[0] ?? ""];
        if (!values.length || values.length > 45) throw new RangeError("Data ERROR");
        setResults(values.map(value => {
          try {
            const x = integerValue(value);
            const result = type === "poisson-pd" ? poissonPmf(rate, x) : poissonCdf(rate, x);
            return { x: String(x), value: formatValue(result) };
          } catch { return { x: value, value: "ERROR" }; }
        }));
      }
      setError("");
    } catch (cause) {
      setResults([]);
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  function updateX(index: number, value: string) {
    setXValues(previous => previous.map((item, i) => i === index ? value : item));
    setResults([]);
  }

  const isNormal = type.startsWith("normal") || type === "inverse-normal";
  const isBinomial = type.startsWith("binomial");

  return <main className="page distribution-page">
    <header className="topbar">
      <button className="matrix-back" onClick={onBack}>← Tính toán</button>
      <div className="brand-mark">CASIO</div>
      <div><strong>fx-580VN X</strong><span>Distribution · Phân phối</span></div>
      <div className="top-spacer"/>
      <span className="distribution-mode-pill">DIST</span>
    </header>
    <section className="matrix-workspace">
      <div className="matrix-main">
        <div className="matrix-title-row"><div><span className="eyebrow">CHẾ ĐỘ 07</span><h1>Tính toán phân phối</h1><p>Bảy loại phân phối xác suất theo menu của máy.</p></div><div className="matrix-ans-badge">7 TYPES</div></div>
        <div className="matrix-editor-card">
          <div className="distribution-type-select"><label>Loại phân phối<select value={type} onChange={event => { setType(event.target.value as DistributionType); setResults([]); setError(""); }}>{
            types.map(item => <option key={item.value} value={item.value}>{item.label} · {item.name}</option>)
          }</select></label></div>
          {isNormal ? <div className="distribution-fields">
            {type === "normal-pd" && <label>x<input value={xValues[0] ?? ""} onChange={event => { setXValues([event.target.value]); setResults([]); }}/></label>}
            {type === "normal-cd" && <><label>Lower<input value={lower} onChange={event => { setLower(event.target.value); setResults([]); }}/></label><label>Upper<input value={upper} onChange={event => { setUpper(event.target.value); setResults([]); }}/></label></>}
            {type === "inverse-normal" && <label>Area (0–1)<input value={area} onChange={event => { setArea(event.target.value); setResults([]); }}/></label>}
            <label>σ (độ lệch chuẩn)<input value={sigma} onChange={event => { setSigma(event.target.value); setResults([]); }}/></label>
            <label>μ (trung bình)<input value={mean} onChange={event => { setMean(event.target.value); setResults([]); }}/></label>
          </div> : <>
            <div className="distribution-parameters">
              {isBinomial ? <><label>N (số lần thử)<input value={n} onChange={event => { setN(event.target.value); setResults([]); }}/></label><label>p (xác suất)<input value={probability} onChange={event => { setProbability(event.target.value); setResults([]); }}/></label></> : <label>λ (trung bình)<input value={lambda} onChange={event => { setLambda(event.target.value); setResults([]); }}/></label>}
            </div>
            <div className="distribution-list-toggle"><span>Dữ liệu x</span><div className="matrix-tabs"><button className={!listMode ? "selected" : ""} onClick={() => { setListMode(false); setResults([]); }}>Variable</button><button className={listMode ? "selected" : ""} onClick={() => { setListMode(true); setResults([]); }}>List</button></div></div>
            {listMode ? <div className="distribution-x-list">{xValues.map((value, index) => <div key={index}><span>{index + 1}</span><input aria-label={`x dòng ${index + 1}`} value={value} onChange={event => updateX(index, event.target.value)}/><button aria-label="Xóa dòng" onClick={() => { setXValues(previous => previous.length > 1 ? previous.filter((_, i) => i !== index) : [""]); setResults([]); }}>×</button></div>)}</div> : <div className="distribution-fields"><label>x<input value={xValues[0] ?? ""} onChange={event => { setXValues([event.target.value]); setResults([]); }}/></label></div>}
            {listMode && <div className="distribution-list-footer"><span>{xValues.length}/45 giá trị</span><button disabled={xValues.length >= 45} onClick={() => setXValues(previous => [...previous, ""])}>+ Thêm giá trị</button></div>}
          </>}
          <div className="stats-calculate-row"><button onClick={calculate}>Tính phân phối</button><span>{currentType.name}</span></div>
          {error && <p className="matrix-error" role="alert">{error}</p>}
        </div>
      </div>
      <aside className="matrix-result-panel">
        <div className="result-panel-heading"><div><span className="eyebrow">KẾT QUẢ</span><h2>{currentType.label}</h2></div><span className="result-symbol">P</span></div>
        {results.length ? <div className="distribution-results"><div className="distribution-result-head"><span>x / Biến</span><span>P / Kết quả</span></div>{results.map((item, index) => <div className="distribution-result-row" key={index}><span>{item.x}</span><strong>{item.value}</strong></div>)}</div> : <div className="matrix-empty-result"><div>∫</div><strong>Chưa có kết quả</strong><p>Chọn loại phân phối, nhập các biến rồi nhấn Tính phân phối.</p></div>}
        <div className="matrix-result-note"><strong>Độ chính xác</strong><p>Kết quả hiển thị 10 chữ số có nghĩa. Danh sách hỗ trợ tối đa 45 giá trị x.</p></div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Distribution workspace</span><span>Normal · Binomial · Poisson</span></footer>
  </main>;
}
