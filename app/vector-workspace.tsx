"use client";

import { useEffect, useMemo, useState } from "react";
import { type Vector, vectorAdd, vectorAngle, vectorCross, vectorDot, vectorMagnitude, vectorScale, vectorSubtract, vectorUnit } from "@/core/modes/vector";
import { Rational } from "@/core/numeric/rational";

type VectorName = "VctA" | "VctB" | "VctC" | "VctD";
type VectorOperand = VectorName | "VctAns";
type StoredVectors = Record<VectorName, string[]>;
const names: VectorName[] = ["VctA", "VctB", "VctC", "VctD"];
const emptyVectors = (): StoredVectors => ({ VctA: ["0", "0"], VctB: ["0", "0"], VctC: ["0", "0"], VctD: ["0", "0"] });
type PhysicalKey = { t: string; c: string; s?: string; a?: string };
const keypadRows: PhysicalKey[][] = [
  [{t:"SHIFT",c:"shift"},{t:"ALPHA",c:"alpha"},{t:"↑",c:"nav"},{t:"←",c:"nav"},{t:"→",c:"nav"},{t:"↓",c:"nav"},{t:"MENU",c:"function",s:"SETUP"},{t:"ON",c:"power"}],
  [{t:"OPTN",c:"function"},{t:"CALC",c:"function",s:"SOLVE"},{t:"∫",c:"function"},{t:"x",c:"function"}],
  [{t:"a b/c",c:"function",s:"d/c"},{t:"√",c:"function",s:"∛"},{t:"x²",c:"function",s:"x³"},{t:"x^□",c:"function",s:"x√"},{t:"log",c:"function",s:"10^"},{t:"ln",c:"function",s:"exp",a:"e"}],
  [{t:"(-)",c:"function",s:"Abs"},{t:"°′″",c:"function"},{t:"x⁻¹",c:"function",s:"x!"},{t:"sin",c:"function",s:"sin⁻¹"},{t:"cos",c:"function",s:"cos⁻¹"},{t:"tan",c:"function",s:"tan⁻¹"}],
  [{t:"STO",c:"function",s:"RCL"},{t:"ENG",c:"function",s:"ENG−"},{t:"(",c:"function",s:"Pol"},{t:")",c:"function",s:"Rec"},{t:"S⇔D",c:"function"},{t:"M+",c:"function",s:"M−"}],
  [{t:"7",c:"number",a:"A",s:"CONST"},{t:"8",c:"number",a:"B",s:"CONV"},{t:"9",c:"number",a:"C"},{t:"DEL",c:"utility"},{t:"AC",c:"utility"}],
  [{t:"4",c:"number",a:"D"},{t:"5",c:"number",a:"E"},{t:"6",c:"number",a:"F"},{t:"×",c:"operator"},{t:"÷",c:"operator",s:"÷R"}],
  [{t:"1",c:"number",a:"X"},{t:"2",c:"number",a:"Y"},{t:"3",c:"number",a:"Z"},{t:"+",c:"operator"},{t:"−",c:"operator"}],
  [{t:"0",c:"number",a:"M",s:"Rnd"},{t:".",c:"number",s:"Ran#",a:"RanInt#"},{t:"×10ˣ",c:"function",s:"π"},{t:"Ans",c:"function",s:"PreAns"},{t:"=",c:"equals",s:"FACT"}],
];

function parseVector(values: string[]): Vector { return values.map(value => Rational.fromDecimal(value.trim() || "0")); }
function fmt(value: number): string { return Number.isFinite(value) ? Number(value.toPrecision(10)).toString() : "Math ERROR"; }

export default function VectorWorkspace({ onBack }: { onBack: () => void }) {
  const [vectors, setVectors] = useState<StoredVectors>(emptyVectors);
  const [selected, setSelected] = useState<VectorName>("VctA");
  const [rightOperand, setRightOperand] = useState<VectorOperand>("VctB");
  const [dimension, setDimension] = useState<2 | 3>(2);
  const [angleUnit, setAngleUnit] = useState<"DEG" | "RAD" | "GRA">("DEG");
  const [scalar, setScalar] = useState("2");
  const [vctAns, setVctAns] = useState<string[] | null>(null);
  const [scalarResult, setScalarResult] = useState<string | null>(null);
  const [resultLabel, setResultLabel] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [componentIndex, setComponentIndex] = useState(0);
  const [keyBuffer, setKeyBuffer] = useState("");
  const [shiftOn, setShiftOn] = useState(false);
  const [alphaOn, setAlphaOn] = useState(false);
  const [activeOperation, setActiveOperation] = useState("add");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-vectors-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { vectors?: Partial<StoredVectors>; vctAns?: string[] | null };
          const restored = { ...emptyVectors(), ...(parsed.vectors ?? {}) };
          setVectors(restored); setVctAns(parsed.vctAns ?? null);
          setDimension(restored.VctA.length === 3 ? 3 : 2);
        }
      } catch { setVectors(emptyVectors()); }
      finally { setReady(true); }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (ready) window.localStorage.setItem("fx580vnx-vectors-v1", JSON.stringify({ vectors, vctAns })); }, [vectors, vctAns, ready]);

  const current = vectors[selected].slice(0, dimension);
  const second = rightOperand === "VctAns" ? (vctAns ?? []) : vectors[rightOperand].slice(0, dimension);
  const resultPreview = useMemo(() => vctAns ? vctAns.map((v,i)=>`${["x","y","z"][i]}:${v}`).join("  ") : "—", [vctAns]);

  function resizeVector(name: VectorName, next: 2 | 3) {
    setVectors(prev => ({ ...prev, [name]: Array.from({length:next},(_,i)=>prev[name][i] ?? "0") }));
    if (name === selected) { setDimension(next); setComponentIndex(0); }
    setError("");
  }
  function updateComponent(index:number,value:string) {
    setVectors(prev => ({...prev,[selected]:prev[selected].map((v,i)=>i===index?value:v)}));
    setError("");
  }
  function runVector(label:string, operation:()=>Vector|number[]) {
    try {
      const output=operation();
      setResultLabel(label);
      setVctAns(output.map(value=>value instanceof Rational?value.toFractionString():fmt(value)));
      setScalarResult(null); setError("");
    } catch(cause) { setVctAns(null);setScalarResult(null);setError(cause instanceof Error?cause.message:"Math ERROR"); }
  }
  function runScalar(label:string, operation:()=>Rational|number) {
    try {
      const output=operation(); setResultLabel(label);
      setScalarResult(output instanceof Rational?output.toFractionString():fmt(output)); setError("");
    } catch(cause) { setScalarResult(null);setError(cause instanceof Error?cause.message:"Math ERROR"); }
  }
  function execute(op:string) {
    setActiveOperation(op);
    const a=parseVector(vectors[selected]), b=parseVector(second);
    if (op==="add") runVector(`${selected} + ${rightOperand}`,()=>vectorAdd(a,b));
    if (op==="sub") runVector(`${selected} − ${rightOperand}`,()=>vectorSubtract(a,b));
    if (op==="scale") runVector(`${scalar} × ${selected}`,()=>vectorScale(a,Rational.fromDecimal(scalar)));
    if (op==="dot") runScalar(`${selected} · ${rightOperand}`,()=>vectorDot(a,b));
    if (op==="cross") runVector(`${selected} × ${rightOperand}`,()=>vectorCross(a,b));
    if (op==="abs") runScalar(`Abs(${selected})`,()=>vectorMagnitude(a));
    if (op==="unit") runVector(`UnitV(${selected})`,()=>vectorUnit(a));
    if (op==="angle") runScalar(`Angle(${selected}, ${rightOperand})`,()=>{const value=vectorAngle(a,b,angleUnit==="RAD"?"RAD":"DEG");return angleUnit==="GRA"?value*10/9:value;});
  }
  function pressKey(key:string) {
    if(key==="MENU"||key==="ON"){onBack();return;}
    if(key==="SHIFT"){setShiftOn(v=>!v);return;}
    if(key==="ALPHA"){setAlphaOn(v=>!v);return;}
    if(key==="↑"){const next=Math.max(0,componentIndex-1);setComponentIndex(next);setKeyBuffer(current[next]&&current[next]!=="0"?current[next]:"");return;}
    if(key==="↓"){const next=Math.min(dimension-1,componentIndex+1);setComponentIndex(next);setKeyBuffer(current[next]&&current[next]!=="0"?current[next]:"");return;}
    if(key==="←"){const target=names[Math.max(0,names.indexOf(selected)-1)];setSelected(target);setDimension(vectors[target].length===3?3:2);setComponentIndex(0);setKeyBuffer("");return;}
    if(key==="→"){const target=names[Math.min(3,names.indexOf(selected)+1)];setSelected(target);setDimension(vectors[target].length===3?3:2);setComponentIndex(0);setKeyBuffer("");return;}
    if(key==="AC"){setKeyBuffer("");setVectors(p=>({...p,[selected]:Array.from({length:dimension},()=>"0")}));setError("");return;}
    if(key==="DEL"){const next=(keyBuffer||current[componentIndex]).slice(0,-1)||"0";setKeyBuffer(next);updateComponent(componentIndex,next);return;}
    if(key==="="){execute(activeOperation);return;}
    if(/^[0-9.]$/.test(key)||key==="(-)"){
      const next=key==="(-)"? (keyBuffer.startsWith("-")?keyBuffer.slice(1):"-"+keyBuffer) : keyBuffer+key;
      setKeyBuffer(next);updateComponent(componentIndex,next);return;
    }
    if(key==="+"||key==="−"||key==="×"||key==="÷") setKeyBuffer("");
  }
  function selectVector(name:VectorName){setSelected(name);setDimension(vectors[name].length===3?3:2);setComponentIndex(0);setKeyBuffer("");if(rightOperand===name)setRightOperand(names.find(n=>n!==name)??"VctB");}
  function saveAnswer(){if(!vctAns)return;const target=window.prompt("Lưu VctAns vào A, B, C hoặc D?");if(!target)return;const name=({A:"VctA",B:"VctB",C:"VctC",D:"VctD"} as Record<string,VectorName>)[target.trim().toUpperCase()];if(!name){setError("Chọn A, B, C hoặc D.");return;}setVectors(p=>({...p,[name]:vctAns}));setSelected(name);setDimension(vctAns.length as 2|3);}

  const operations=[["add","Cộng véc-tơ","A + B","＋"],["sub","Trừ véc-tơ","A − B","−"],["scale","Nhân vô hướng","k · A","k"],["dot","Tích vô hướng","A · B","·"],["cross","Tích có hướng","A × B","×"],["abs","Độ lớn","Abs(A)","‖A‖"],["unit","Véc-tơ đơn vị","UnitV(A)","û"],["angle","Góc giữa hai véc-tơ","Angle(A, B)","∠"]] as const;

  return <main className="page vector-device-page">
    <header className="topbar vector-device-topbar"><button className="matrix-back" onClick={onBack}>← Tính toán</button><div className="brand-mark">CASIO</div><div><strong>fx-580VN X</strong><span>Vector · Véc-tơ</span></div><div className="top-spacer"/><span className="vector-mode-pill">VECTOR</span></header>
    <section className="vector-device-layout">
      <div className="calculator vector-calculator" aria-label="Mô phỏng máy tính Casio fx-580VN X chế độ véc-tơ">
        <div className="model-line"><span>CASIO</span><b>fx-580VN X</b></div>
        <div className="vector-lcd-bezel">
          <div className="vector-lcd">
            <div className="vector-lcd-status"><span>VECTOR</span><span>{angleUnit}</span><span>{dimension}D</span><span>{shiftOn?"S":""}{alphaOn?"A":""}</span></div>
            <div className="vector-lcd-heading"><b>05  TÍNH TOÁN VÉC-TƠ</b><span>VctAns</span></div>
            <div className="vector-lcd-tabs" aria-label="Chọn biến véc-tơ">{names.map(n=><button key={n} className={selected===n?"on":""} onClick={()=>selectVector(n)}>{n}</button>)}</div>
            <div className="vector-lcd-config">
              <span>CHIỀU <button className={dimension===2?"on":""} onClick={()=>resizeVector(selected,2)}>2D</button><button className={dimension===3?"on":""} onClick={()=>resizeVector(selected,3)}>3D</button></span>
              <span>GÓC <button className={angleUnit==="DEG"?"on":""} onClick={()=>setAngleUnit("DEG")}>DEG</button><button className={angleUnit==="RAD"?"on":""} onClick={()=>setAngleUnit("RAD")}>RAD</button><button className={angleUnit==="GRA"?"on":""} onClick={()=>setAngleUnit("GRA")}>GRA</button></span>
            </div>
            <div className="vector-lcd-editor">
              {current.map((value,i)=><label key={i} className={componentIndex===i?"focus":""}><span>{["X","Y","Z"][i]}</span><input aria-label={`${selected} ${["X","Y","Z"][i]}`} value={value} inputMode="decimal" onFocus={()=>{setComponentIndex(i);setKeyBuffer(value==="0"?"":value);}} onChange={e=>updateComponent(i,e.target.value)} onBlur={()=>{try{Rational.fromDecimal(value.trim()||"0");}catch{setError("Input ERROR");}}}/></label>)}
              <div className="vector-lcd-glyph" aria-label="Minh họa véc-tơ"><svg viewBox="0 0 64 44" role="img"><path d="M8 35H58M13 40V4" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55"/><path d="M13 35L49 10" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M42 10L49 10L48 17" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M13 35L35 35L35 20" fill="none" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1" opacity=".65"/><text x="51" y="9" fontSize="6" fill="currentColor">v</text><text x="57" y="42" fontSize="6" fill="currentColor">x</text><text x="5" y="6" fontSize="6" fill="currentColor">y</text></svg></div>
            </div>
            <div className="vector-lcd-operations-title">PHÉP TOÁN <span>{selected} / {rightOperand}</span></div>
            <div className="vector-lcd-operand"><span>B =</span><select value={rightOperand} onChange={e=>setRightOperand(e.target.value as VectorOperand)}>{names.filter(n=>n!==selected).map(n=><option key={n} value={n}>{n}</option>)}<option value="VctAns" disabled={!vctAns}>VctAns</option></select><span>k =</span><input aria-label="Hệ số nhân" value={scalar} onChange={e=>setScalar(e.target.value)}/></div>
            <div className="vector-lcd-operations">{operations.map(([id,label,formula,glyph])=><button key={id} className={activeOperation===id?"selected":""} onClick={()=>execute(id)}><b>{glyph}</b><span>{label}<small>{formula}</small></span></button>)}</div>
            <div className="vector-lcd-result"><span>▶ {resultLabel||"VctAns"}</span><strong>{error||scalarResult||resultPreview}</strong><button onClick={saveAnswer} disabled={!vctAns}>STO</button></div>
            <div className="vector-lcd-footer"><span>VctA–D AUTO SAVE</span><span>2D / 3D</span><span>{error?"ERROR":"READY"}</span></div>
          </div>
        </div>
        <div className="vector-classwiz">CLASSWIZ</div>
        <div className="keypad vector-keypad">
          {keypadRows.map((row,ri)=>ri===0?<div className="key-row key-row-top" key={ri}>
            <button className="key key-shift" onClick={()=>pressKey("SHIFT")}><span className="key-primary">SHIFT</span></button>
            <button className="key key-alpha" onClick={()=>pressKey("ALPHA")}><span className="key-primary">ALPHA</span></button>
            <div className="direction-pad" aria-label="Phím điều hướng">{["↑","←","→","↓"].map(k=><button key={k} className={`key key-nav direction-${k==="↑"?"up":k==="↓"?"down":k==="←"?"left":"right"}`} onClick={()=>pressKey(k)}>{k}</button>)}<span className="direction-center"/></div>
            <button className="key key-function" onClick={()=>onBack()}><small className="key-shift-label">SETUP</small><span className="key-primary">MENU</span></button><button className="key key-power" onClick={onBack}>ON</button>
          </div>:<div className={`key-row key-row-${row.length}`} key={ri}>{row.map((key,ki)=><button key={ri+"-"+ki} className={`key key-${key.c}`} onClick={()=>pressKey(key.t)}>{key.s && <small className="key-shift-label">{key.s}</small>}{key.a && <small className="key-alpha-label">{key.a}</small>}<span className="key-primary">{key.t}</span></button>)}</div>)}
        </div>
        <div className="calculator-foot"><span>Natural-V.P.A.M.</span><span>2nd edition</span></div>
      </div>
      <aside className="vector-device-help"><b>ĐIỀU KHIỂN</b><p>Chạm trực tiếp vào các vùng trên màn hình LCD để chọn véc-tơ, nhập thành phần, đổi 2D/3D và thực hiện phép toán.</p><p>Dùng cụm phím điều hướng để chuyển giữa các thành phần X, Y, Z và các biến véc-tơ.</p><div><strong>VctAns</strong><span>{vctAns?resultPreview:"Chưa có kết quả"}</span></div><button onClick={onBack}>← Trở về tính toán</button></aside>
    </section>
  </main>;
}
