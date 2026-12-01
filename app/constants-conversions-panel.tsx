"use client";

import { useMemo, useState } from "react";
import { formatResult } from "@/core/evaluate";
import {
  type ConversionCategory, type ScientificConstantCategory,
  convertMeasurement, MEASUREMENT_CONVERSIONS, SCIENTIFIC_CONSTANTS,
} from "@/core/scientific-data";

type DataTab = "constants" | "conversions";
const constantCategories: ScientificConstantCategory[] = [
  "Universal", "Electromagnetic", "Atomic & Nuclear", "Physico-Chem", "Adopted Values", "Other",
];
const conversionCategories: ConversionCategory[] = [
  "Length", "Area", "Volume", "Mass", "Velocity", "Pressure", "Energy", "Power", "Temperature",
];
export default function ConstantsConversionsPanel({
  initialTab,
  onClose,
  onInsert,
}: {
  initialTab: DataTab;
  onClose: () => void;
  onInsert: (value: string) => void;
}) {
  const [tab, setTab] = useState<DataTab>(initialTab);
  const [constantCategory, setConstantCategory] = useState<ScientificConstantCategory>("Universal");
  const [search, setSearch] = useState("");
  const [conversionCategory, setConversionCategory] = useState<ConversionCategory>("Length");
  const [conversionId, setConversionId] = useState("cm-in");
  const [input, setInput] = useState("5");
  const [converted, setConverted] = useState("");
  const [error, setError] = useState("");

  const constants = useMemo(() => SCIENTIFIC_CONSTANTS.filter(item =>
    item.category === constantCategory &&
    (item.symbol.toLowerCase().includes(search.toLowerCase()) || item.name.toLowerCase().includes(search.toLowerCase())),
  ), [constantCategory, search]);
  const conversions = MEASUREMENT_CONVERSIONS.filter(item => item.category === conversionCategory);
  const selectedConversion = MEASUREMENT_CONVERSIONS.find(item => item.id === conversionId);

  function changeConversionCategory(category: ConversionCategory) {
    setConversionCategory(category);
    const first = MEASUREMENT_CONVERSIONS.find(item => item.category === category);
    if (first) setConversionId(first.id);
    setConverted(""); setError("");
  }
  function calculateConversion() {
    try {
      if (!input.trim() || !Number.isFinite(Number(input))) throw new RangeError("Data ERROR");
      setConverted(formatResult(convertMeasurement(Number(input), conversionId)));
      setError("");
    } catch (cause) {
      setConverted("");
      setError(cause instanceof Error ? cause.message : "Math ERROR");
    }
  }

  return <div className="constants-panel-backdrop" role="presentation" onClick={onClose}>
    <section className="constants-panel" role="dialog" aria-modal="true" aria-labelledby="constants-panel-title" onClick={event => event.stopPropagation()}>
      <header className="constants-panel-header"><div><span className="eyebrow">CALCULATE · REFERENCE DATA</span><h2 id="constants-panel-title">Hằng số & chuyển đổi</h2><p>47 hằng số khoa học và 40 lệnh chuyển đổi độ đo.</p></div><button onClick={onClose} aria-label="Đóng">×</button></header>
      <div className="constants-panel-tabs">
        <button className={tab === "constants" ? "selected" : ""} onClick={() => { setTab("constants"); setError(""); }}><strong>CONST</strong><small>47 hằng số khoa học</small></button>
        <button className={tab === "conversions" ? "selected" : ""} onClick={() => { setTab("conversions"); setError(""); }}><strong>CONV</strong><small>40 chuyển đổi đơn vị</small></button>
      </div>
      {tab === "constants" ? <div className="constants-panel-body">
        <label className="constants-filter">Danh mục<select value={constantCategory} onChange={event => setConstantCategory(event.target.value as ScientificConstantCategory)}>
          {constantCategories.map(category => <option key={category} value={category}>{category}</option>)}
        </select></label>
        <label className="constants-search">Tìm hằng số<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Ký hiệu hoặc tên hằng số"/></label>
        <div className="constants-list">
          {constants.map(item => <button key={item.id} onClick={() => onInsert(item.value.toString())}>
            <span><strong>{item.symbol}</strong><small>{item.name}</small></span><code>{item.value.toExponential(8)}</code><span className="constants-insert">Chèn</span>
          </button>)}
          {!constants.length && <p className="constants-empty">Không tìm thấy hằng số trong danh mục này.</p>}
        </div>
        <p className="constants-note">Giá trị theo bảng CODATA 2014 của fx-580VN X. Chọn một hằng số để chèn giá trị vào biểu thức hiện tại.</p>
      </div> : <div className="constants-panel-body">
        <label className="constants-filter">Danh mục chuyển đổi<select value={conversionCategory} onChange={event => changeConversionCategory(event.target.value as ConversionCategory)}>
          {conversionCategories.map(category => <option key={category} value={category}>{category}</option>)}
        </select></label>
        <label className="constants-filter">Lệnh chuyển đổi<select value={conversionId} onChange={event => { setConversionId(event.target.value); setConverted(""); setError(""); }}>
          {conversions.map(item => <option key={item.id} value={item.id}>{item.from} → {item.to} · {item.label}</option>)}
        </select></label>
        <label className="constants-search">Giá trị cần chuyển đổi<input value={input} onChange={event => { setInput(event.target.value); setConverted(""); setError(""); }} inputMode="decimal"/></label>
        <button className="constants-convert-button" onClick={calculateConversion}>Chuyển đổi</button>
        {error && <p className="matrix-error" role="alert">{error}</p>}
        {converted && selectedConversion && <div className="constants-conversion-result">
          <span>{selectedConversion.from} → {selectedConversion.to}</span>
          <strong>{converted} {selectedConversion.to}</strong>
          <button onClick={() => onInsert(converted)}>Chèn kết quả vào biểu thức</button>
        </div>}
        <p className="constants-note">Công thức chuyển đổi theo NIST Special Publication 811 (2008). Chuyển đổi cal ↔ J dùng định nghĩa calorie tại 15°C.</p>
      </div>}
      <footer className="constants-panel-footer"><span>fx-580VN X · CONST / CONV</span><span>ESC để đóng</span></footer>
    </section>
  </div>;
}
