"use client";

import { useCallback, useEffect, useState } from "react";
import BaseNWorkspace from "@/app/base-n-workspace";
import ComplexWorkspace from "@/app/complex-workspace";
import DistributionWorkspace from "@/app/distribution-workspace";
import EquationWorkspace from "@/app/equation-workspace";
import InequalityWorkspace from "@/app/inequality-workspace";
import MatrixWorkspace from "@/app/matrix-workspace";
import StatisticsWorkspace from "@/app/statistics-workspace";
import RatioWorkspace from "@/app/ratio-workspace";
import TableWorkspace from "@/app/table-workspace";
import VectorWorkspace from "@/app/vector-workspace";
import VerifyWorkspace from "@/app/verify-workspace";
import FunctionCalculations from "@/app/function-calculations";
import CoordinateConversionPanel from "@/app/coordinate-conversion-panel";
import SexagesimalConversionPanel from "@/app/sexagesimal-conversion-panel";
import ConstantsConversionsPanel from "@/app/constants-conversions-panel";
import CalcVariablePanel from "@/app/calc-variable-panel";
import RemainderDivisionPanel from "@/app/remainder-division-panel";
import SolvePanel from "@/app/solve-panel";
import SetupPanel from "@/app/setup-panel";
import MathExpressionDisplay from "@/app/math-expression-display";
import { DEFAULT_DISPLAY_MODE, formatResultForDisplay, isDisplayMode, type DisplayMode } from "@/core/display-mode";
import { AngleUnit, formatResult } from "@/core/evaluate";
import { type CoordinateOperation } from "@/core/modes/coordinates";
import { calculateExpression } from "@/core/evaluator/calculate";
import { primeFactorization } from "@/core/prime-factorization";
import { toggleFractionDecimal, toggleMixedImproper } from "@/core/fraction-display";
import { formatEngineeringNotation } from "@/core/engineering-display";
import { DEFAULT_NUMBER_FORMAT, formatNumberDisplay, type NumberFormatMode } from "@/core/number-format";
import { type CalculusOperation } from "@/core/modes/calculus";
import { EMPTY_MEMORY, MEMORY_VARIABLES, MemoryState, adjustIndependentMemory, storeMemoryValue, toExactMemory } from "@/core/memory";
import {
  INITIAL_KEYBOARD_MODIFIERS,
  hyperbolicFunctionFor,
  pressModifier,
  resolveKeyFunction,
} from "@/core/keyboard/controller";
import { insertAtCursor, deleteBeforeCursor, deleteAtCursor, insertFractionTemplate, insertPowerTemplate, insertFunctionTemplate, insertNthRootTemplate, moveCursorByStructure } from "@/core/keyboard/editor";

const keyRows: Key[][] = [
  [
    { label: "SHIFT", kind: "shift" }, { label: "ALPHA", kind: "alpha" },
    { label: "↑", kind: "nav" }, { label: "←", kind: "nav" },
    { label: "→", kind: "nav" }, { label: "↓", kind: "nav" },
    { label: "MENU", kind: "function", shift: "SETUP" }, { label: "ON", kind: "power" }
  ],
  [
    { label: "OPTN", kind: "function" }, { label: "CALC", kind: "function", shift: "SOLVE" },
    { label: "∫", kind: "function" }, { label: "x", kind: "function" }
  ],
  [
    { label: "a b/c", kind: "function", shift: "d/c" }, { label: "√", kind: "function", shift: "cbrt" },
    { label: "x²", kind: "function", shift: "x³" }, { label: "x^□", kind: "function", shift: "x√" },
    { label: "log", kind: "function", shift: "10^" }, { label: "ln", kind: "function", shift: "exp", alpha: "e" }
  ],
  [
    { label: "(-)", kind: "function", shift: "Abs" }, { label: "°′″", kind: "function" },
    { label: "x⁻¹", kind: "function", shift: "x!" }, { label: "sin", kind: "function", shift: "asin" },
    { label: "cos", kind: "function", shift: "acos" }, { label: "tan", kind: "function", shift: "atan" }
  ],
  [
    { label: "STO", kind: "function", shift: "RCL" }, { label: "ENG", kind: "function", shift: "ENG−" },
    { label: "(", kind: "function", shift: "Pol" }, { label: ")", kind: "function", shift: "Rec" },
    { label: "S⇔D", kind: "function" }, { label: "M+", kind: "function", shift: "M−" }
  ],
  [
    { label: "7", kind: "number", alpha: "A", shift: "CONST" }, { label: "8", kind: "number", alpha: "B", shift: "CONV" },
    { label: "9", kind: "number", alpha: "C" }, { label: "DEL", kind: "utility" },
    { label: "AC", kind: "utility" }
  ],
  [
    { label: "4", kind: "number", alpha: "D" }, { label: "5", kind: "number", alpha: "E" },
    { label: "6", kind: "number", alpha: "F" }, { label: "×", kind: "operator" },
    { label: "÷", kind: "operator", shift: "÷R" }
  ],
  [
    { label: "1", kind: "number", alpha: "X" }, { label: "2", kind: "number", alpha: "Y" },
    { label: "3", kind: "number", alpha: "Z" }, { label: "+", kind: "operator" },
    { label: "−", kind: "operator" }
  ],
  [
    { label: "0", kind: "number", alpha: "M", shift: "Rnd" }, { label: ".", kind: "number", shift: "Ran#", alpha: "RanInt#" },
    { label: "×10ˣ", kind: "function", shift: "π" }, { label: "Ans", kind: "function", alpha: "PreAns" },
    { label: "=", kind: "equals", shift: "FACT" }
  ]
];

type Key = { label: string; kind: string; alpha?: string; shift?: string };
export default function Home() {
  const [expression, setExpression] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const [result, setResult] = useState("0");
  const [angle, setAngle] = useState<AngleUnit>("DEG");
  const [error, setError] = useState("");
  const [modifiers, setModifiers] = useState(INITIAL_KEYBOARD_MODIFIERS);
  const shift = modifiers.shift;
  const [history, setHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [historyDraft, setHistoryDraft] = useState("");
  const [memory, setMemory] = useState<MemoryState>(EMPTY_MEMORY);
  const [answerMemory, setAnswerMemory] = useState("0");
  const [previousAnswer, setPreviousAnswer] = useState("0");
  const [storeArmed, setStoreArmed] = useState(false);
  const [recallArmed, setRecallArmed] = useState(false);
  const [memoryReady, setMemoryReady] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [factorizationValue, setFactorizationValue] = useState<string | null>(null);
  const [functionPanelOpen, setFunctionPanelOpen] = useState(false);
  const [functionPanelOperation, setFunctionPanelOperation] = useState<CalculusOperation>("differentiate");
  const [coordinatePanelOpen, setCoordinatePanelOpen] = useState(false);
  const [coordinatePanelOperation, setCoordinatePanelOperation] = useState<CoordinateOperation>("pol");
  const [sexagesimalPanelOpen, setSexagesimalPanelOpen] = useState(false);
  const [constantsPanelOpen, setConstantsPanelOpen] = useState(false);
  const [constantsPanelTab, setConstantsPanelTab] = useState<"constants" | "conversions">("constants");
  const [calcPanelOpen, setCalcPanelOpen] = useState(false);
  const [remainderPanelOpen, setRemainderPanelOpen] = useState(false);
  const [remainderInitialDividend, setRemainderInitialDividend] = useState("5");
  const [solvePanelOpen, setSolvePanelOpen] = useState(false);
  const [hyperbolicArmed, setHyperbolicArmed] = useState<"normal" | "inverse" | null>(null);
  const [engineeringOriginal, setEngineeringOriginal] = useState<string | null>(null);
  const [numberFormat, setNumberFormat] = useState<NumberFormatMode>(DEFAULT_NUMBER_FORMAT.mode);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(DEFAULT_DISPLAY_MODE);
  const [numberDigits, setNumberDigits] = useState(DEFAULT_NUMBER_FORMAT.digits);
  const [numberFormatReady, setNumberFormatReady] = useState(false);
  const [setupPanelOpen, setSetupPanelOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mode, setMode] = useState<"Calculate" | "Base-N" | "Complex" | "Distribution" | "Equation" | "Inequality" | "Matrix" | "Statistics" | "Table" | "Vector" | "Verify" | "Ratio">("Calculate");

  const press = useCallback((key: Key) => {
    if (key.label === "SHIFT" || key.label === "ALPHA") {
      setModifiers(current => pressModifier(key.label as "SHIFT" | "ALPHA", current));
      return;
    }
    const shiftWasActive = modifiers.shift;
    const resolved = resolveKeyFunction({ primary: key.label, alpha: key.alpha, shift: key.shift }, modifiers);
    const k = resolved.value;
    setModifiers(resolved.modifiers);
    if (hyperbolicArmed && !["hyp", "sin", "cos", "tan"].includes(k)) setHyperbolicArmed(null);
    if (menuOpen) {
      if (k === "2") { setMode("Complex"); setMenuOpen(false); return; }
      if (k === "3") { setMode("Base-N"); setMenuOpen(false); return; }
      if (k === "4") { setMode("Matrix"); setMenuOpen(false); return; }
      if (k === "5") { setMode("Vector"); setMenuOpen(false); return; }
      if (k === "6") { setMode("Statistics"); setMenuOpen(false); return; }
      if (k === "7") { setMode("Distribution"); setMenuOpen(false); return; }
      if (k === "8") { setMode("Table"); setMenuOpen(false); return; }
      if (k === "9") { setMode("Equation"); setMenuOpen(false); return; }
      if (k === "0") { setMode("Inequality"); setMenuOpen(false); return; }
      if (k === "1" || k === "MENU" || k === "AC" || k === "=") { setMenuOpen(false); return; }
      if (/^[0-9]$/.test(k)) return;
      if (["↑", "↓", "←", "→"].includes(k)) return;
    }
    if (recallArmed) {
      const variable = key.alpha?.toLowerCase();
      if (variable && MEMORY_VARIABLES.includes(variable as typeof MEMORY_VARIABLES[number])) {
        const value = memory[variable as typeof MEMORY_VARIABLES[number]];
        const edited = insertAtCursor(expression, cursorPosition, value);
        setExpression(edited.expression); setCursorPosition(edited.cursor);
        setRecallArmed(false); setError(""); setJustEvaluated(false); return;
      }
      if (key.label !== "ALPHA") setRecallArmed(false);
    }
    if (storeArmed && MEMORY_VARIABLES.includes(k.toLowerCase() as typeof MEMORY_VARIABLES[number])) {
      setMemory(current => storeMemoryValue(current, k.toLowerCase() as typeof MEMORY_VARIABLES[number], answerMemory));
      setStoreArmed(false);
      setError("");
      return;
    }
    if (k === "STO") { setStoreArmed(true); return; }
    if (k === "RCL") { setRecallArmed(true); return; }
    if (k === "M+" || k === "M−") {
      try {
        setMemory(current => adjustIndependentMemory(current, answerMemory, k === "M+" ? "add" : "subtract"));
        setError("");
      } catch { setError("Math ERROR"); }
      return;
    }
    if (k === "hyp") { setHyperbolicArmed(shiftWasActive ? "inverse" : "normal"); return; }
    if (hyperbolicArmed && ["sin", "cos", "tan"].includes(k)) {
      const fn = hyperbolicFunctionFor(k as "sin" | "cos" | "tan", hyperbolicArmed === "inverse");
      const edited = insertFunctionTemplate(expression, cursorPosition, fn);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); setEngineeringOriginal(null); setHyperbolicArmed(null); return;
    }
    if (hyperbolicArmed) setHyperbolicArmed(null);
    if (k === "AC") { setExpression(""); setCursorPosition(0); setResult("0"); setError(""); setJustEvaluated(false); setFactorizationValue(null); setHyperbolicArmed(null); setEngineeringOriginal(null); setRecallArmed(false); setStoreArmed(false); setModifiers(INITIAL_KEYBOARD_MODIFIERS); return; }
    if (k === "DEL") {
      const edited = deleteBeforeCursor(expression, cursorPosition);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setFactorizationValue(null); return;
    }
    if (k === "DELETE") {
      const edited = deleteAtCursor(expression, cursorPosition);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setFactorizationValue(null); return;
    }
    if (k === "↑") {
      if (history.length) {
        const next = historyCursor < 0 ? 0 : Math.min(historyCursor + 1, history.length - 1);
        if (historyCursor < 0) setHistoryDraft(expression);
        const recalled = history[next].split(" = ")[0];
        setHistoryCursor(next); setExpression(recalled); setCursorPosition(recalled.length); setError("");
      }
      return;
    }
    if (k === "↓") {
      if (historyCursor >= 0) {
        if (historyCursor === 0) { setExpression(historyDraft); setCursorPosition(historyDraft.length); setHistoryCursor(-1); }
        else { const next = historyCursor - 1; const recalled = history[next].split(" = ")[0]; setHistoryCursor(next); setExpression(recalled); setCursorPosition(recalled.length); }
        setError("");
      }
      return;
    }
    if (k === "←" || k === "→") {
      setCursorPosition(moveCursorByStructure(expression, cursorPosition, k === "←" ? "left" : "right"));
      return;
    }
    if (k === "S⇔D") { setResult(toggleFractionDecimal(engineeringOriginal ?? result)); setEngineeringOriginal(null); return; }
    if (k === "d/c") { setResult(toggleMixedImproper(result)); return; }
    if (k === "ENG") { if (engineeringOriginal === null) { const formatted = formatEngineeringNotation(result); if (formatted !== result) { setEngineeringOriginal(result); setResult(formatResultForDisplay(formatted, displayMode)); } } return; }
    if (k === "ENG−") { if (engineeringOriginal !== null) { setResult(engineeringOriginal); setEngineeringOriginal(null); } return; }
    if (k === "FACT") {
      if (factorizationValue !== null) {
        setResult(factorizationValue); setFactorizationValue(null); setError(""); return;
      }
      try {
        const raw = calculateExpression(expression, angle, toExactMemory(memory, answerMemory, previousAnswer));
        const formatted = primeFactorization(BigInt(raw));
        setFactorizationValue(raw); setResult(formatted); setError(""); setJustEvaluated(true); setEngineeringOriginal(null);
      } catch (cause) {
        setError("Math ERROR");
      }
      return;
    }
    if (k === "=") {
      if (factorizationValue !== null) {
        setResult(factorizationValue); setFactorizationValue(null); setError(""); return;
      }
      try {
        const rawResult = calculateExpression(expression, angle, toExactMemory(memory, answerMemory, previousAnswer));
        const formatted = formatNumberDisplay(rawResult, { mode: numberFormat, digits: numberDigits });
        setPreviousAnswer(answerMemory); setAnswerMemory(rawResult);
        setResult(formatted); setHistory(v => [expression + " = " + rawResult, ...v].slice(0, 30));
        setError(""); setJustEvaluated(true); setEngineeringOriginal(null);
      } catch (e) { setError(e instanceof Error ? e.message : "Math ERROR"); }
      return;
    }
    if (k === "ON") { setExpression(""); setCursorPosition(0); setResult("0"); setError(""); setJustEvaluated(false); setFactorizationValue(null); setHyperbolicArmed(null); setEngineeringOriginal(null); setRecallArmed(false); setStoreArmed(false); setModifiers(INITIAL_KEYBOARD_MODIFIERS); return; }
    if (k === "DRG") { setAngle(v => v === "DEG" ? "RAD" : v === "RAD" ? "GRA" : "DEG"); return; }
    if (k === "SETUP") { setSetupPanelOpen(true); return; }
    if (k === "MENU") { setMenuOpen(true); return; }
    if (k === "OPTN") { setFunctionPanelOperation("differentiate"); setFunctionPanelOpen(true); return; }
    if (k === "∫") { setFunctionPanelOperation("integrate"); setFunctionPanelOpen(true); return; }
    if (k === "Pol" || k === "Rec") { setCoordinatePanelOperation(k === "Pol" ? "pol" : "rec"); setCoordinatePanelOpen(true); return; }
    if (k === "°′″") { setSexagesimalPanelOpen(true); return; }
    if (k === "CONST" || k === "CONV") { setConstantsPanelTab(k === "CONST" ? "constants" : "conversions"); setConstantsPanelOpen(true); return; }
    if (k === "CALC") { setCalcPanelOpen(true); return; }
    if (k === "SOLVE") { setSolvePanelOpen(true); return; }
    if (k === "÷R") {
      let initial = expression || "5";
      try { if (expression.trim()) initial = calculateExpression(expression, angle, toExactMemory(memory, answerMemory, previousAnswer)); } catch { /* Keep the current input for editing in the dialog. */ }
      setRemainderInitialDividend(initial); setRemainderPanelOpen(true); return;
    }
    if (k === "ENG" || k === "°′″") return;
    if (k === "a b/c") {
      const edited = insertFractionTemplate(expression, cursorPosition);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); return;
    }
    if (k === "x^□") {
      const edited = insertPowerTemplate(expression, cursorPosition);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); return;
    }
    if (k === "x√") {
      const edited = shiftWasActive ? insertNthRootTemplate(expression, cursorPosition) : insertFunctionTemplate(expression, cursorPosition, "root");
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); return;
    }
    if (k === "√" || k === "sin" || k === "cos" || k === "tan" || k === "log" || k === "ln" || k === "exp" || k === "asin" || k === "acos" || k === "atan" || k === "cbrt" || k === "RanInt#" || k === "Rnd") {
      const edited = insertFunctionTemplate(expression, cursorPosition, k === "√" ? "sqrt" : k);
      setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); return;
    }
    let insert = /^[A-FXYZM]$/.test(k) ? k : k;
    if (k === "×") insert = "*";
    if (k === "÷") insert = "/";
    if (k === "−") insert = "-";
    if (k === "x²") insert = "^2";
    if (k === "x³") insert = "^3";
    if (k === "Abs") insert = "abs(";
    if (k === "x!") insert = "!";
    if (k === "x⁻¹") insert = "^-1";
    if (k === "×10ˣ") insert = "*10^";
    if (k === "π") insert = "π";
    if (k === "10^") insert = "10^";
    if (k === "Ans") insert = "ans";
    if (k === "%") insert = "%";
    if (k === "(-)") insert = "-";
    const insertionPoint = justEvaluated && /^[0-9.]$/.test(k) ? 0 : cursorPosition;
    const edited = insertAtCursor(justEvaluated && /^[0-9.]$/.test(k) ? "" : expression, insertionPoint, insert);
    setExpression(edited.expression); setCursorPosition(edited.cursor); setError(""); setJustEvaluated(false); setFactorizationValue(null); setHistoryCursor(-1); setHistoryDraft("");

  }, [angle, expression, result, modifiers, justEvaluated, memory, answerMemory, previousAnswer, storeArmed, cursorPosition, menuOpen, factorizationValue, hyperbolicArmed, engineeringOriginal, numberFormat, numberDigits, recallArmed, displayMode, history, historyCursor, historyDraft]);


  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-memory-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { memory?: Partial<MemoryState>; ans?: string; preAns?: string };
          setMemory({ ...EMPTY_MEMORY, ...(parsed.memory ?? {}) });
          setAnswerMemory(typeof parsed.ans === "string" ? parsed.ans : "0");
          setPreviousAnswer(typeof parsed.preAns === "string" ? parsed.preAns : "0");
        }
      } catch {
        setMemory(EMPTY_MEMORY);
      } finally {
        setMemoryReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!memoryReady) return;
    window.localStorage.setItem("fx580vnx-memory-v1", JSON.stringify({ memory, ans: answerMemory, preAns: previousAnswer }));
  }, [memory, answerMemory, previousAnswer, memoryReady]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem("fx580vnx-number-format-v1");
        if (saved) {
          const parsed = JSON.parse(saved) as { mode?: NumberFormatMode; digits?: number };
          if (parsed.mode && ["NORM1", "NORM2", "FIX", "SCI"].includes(parsed.mode)) setNumberFormat(parsed.mode);
          if (typeof parsed.digits === "number" && Number.isInteger(parsed.digits)) setNumberDigits(Math.max(0, Math.min(9, parsed.digits)));
        }
        const savedDisplayMode = window.localStorage.getItem("fx580vnx-display-mode-v1");
        if (savedDisplayMode && isDisplayMode(savedDisplayMode)) setDisplayMode(savedDisplayMode);
      } catch { /* Use the default number format and display mode. */ }
      finally { setNumberFormatReady(true); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (numberFormatReady) {
      window.localStorage.setItem("fx580vnx-number-format-v1", JSON.stringify({ mode: numberFormat, digits: numberDigits }));
      window.localStorage.setItem("fx580vnx-display-mode-v1", displayMode);
    }
  }, [numberFormat, numberDigits, displayMode, numberFormatReady]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const hasOpenPanel = functionPanelOpen || coordinatePanelOpen || sexagesimalPanelOpen ||
        constantsPanelOpen || calcPanelOpen || remainderPanelOpen || solvePanelOpen || setupPanelOpen;
      if (hasOpenPanel) {
        if (event.key === "Escape") {
          event.preventDefault();
          setFunctionPanelOpen(false); setCoordinatePanelOpen(false); setSexagesimalPanelOpen(false);
          setConstantsPanelOpen(false); setCalcPanelOpen(false); setRemainderPanelOpen(false);
          setSolvePanelOpen(false); setSetupPanelOpen(false);
        }
        return;
      }
      if (menuOpen && event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']")) return;
        if (event.key === "Enter" && target.closest("button")) return;
      }
      if (event.key === "Shift") { press({ label: "SHIFT", kind: "shift" }); return; }
      if (event.key === "Alt") { event.preventDefault(); press({ label: "ALPHA", kind: "alpha" }); return; }
      if (event.key === "Enter" || event.key === "=") { event.preventDefault(); press({ label: "=", kind: "equals" }); }
      else if (event.key === "Backspace") { event.preventDefault(); press({ label: "DEL", kind: "utility" }); }
      else if (event.key === "Delete") { event.preventDefault(); press({ label: "DELETE", kind: "utility" }); }
      else if (event.key === "ArrowUp") { event.preventDefault(); press({ label: "↑", kind: "nav" }); }
      else if (event.key === "ArrowDown") { event.preventDefault(); press({ label: "↓", kind: "nav" }); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); press({ label: "←", kind: "nav" }); }
      else if (event.key === "ArrowRight") { event.preventDefault(); press({ label: "→", kind: "nav" }); }
      else if (event.key === "Escape") { event.preventDefault(); press({ label: "AC", kind: "utility" }); }
      else if (/^[0-9.+*^()\/-]$/.test(event.key)) press({ label: event.key, kind: "number" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, modifiers.alpha, functionPanelOpen, coordinatePanelOpen, sexagesimalPanelOpen, constantsPanelOpen, calcPanelOpen, remainderPanelOpen, solvePanelOpen, setupPanelOpen]);

  if (mode === "Base-N") return <BaseNWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Complex") return <ComplexWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Matrix") return <MatrixWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Vector") return <VectorWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Statistics") return <StatisticsWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Distribution") return <DistributionWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Table") return <TableWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Equation") return <EquationWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Inequality") return <InequalityWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Verify") return <VerifyWorkspace onBack={() => setMode("Calculate")} />;
  if (mode === "Ratio") return <RatioWorkspace onBack={() => setMode("Calculate")} />;

  return <main className="page">
    <header className="topbar"><div className="brand-mark">CASIO</div><div><strong>fx-580VN X</strong><span>Mô phỏng máy tính khoa học</span></div><div className="top-spacer"/><button className="angle-toggle" onClick={() => setAngle(v => v === "DEG" ? "RAD" : v === "RAD" ? "GRA" : "DEG")}>{angle}</button></header>

    <section className="workspace">
      <div className="calculator" aria-label="Máy tính khoa học fx-580VN X">
        <div className="model-line"><span>CASIO</span><b>fx-580VN X</b><small>CLASSWIZ</small></div>
        <div className="display-frame">
          <div className="display-status"><span>{angle === "DEG" ? "D" : angle === "RAD" ? "R" : "G"}</span><span>{storeArmed ? "STO" : ""}</span><span>{shift ? "SHIFT" : modifiers.alpha ? (modifiers.alphaLock ? "A-LOCK" : "ALPHA") : ""}</span><span>{displayMode === "MATH" ? "MathI/MathO" : displayMode === "MATH_DECIMAL" ? "MathI/DecimalO" : displayMode === "LINE" ? "LineI/LineO" : "LineI/DecimalO"}</span></div>
          <div className="expression"><MathExpressionDisplay value={expression} cursor={cursorPosition} linear={displayMode.startsWith("LINE")}/></div>
          <div className="result-line">{error ? <span className="error">{error}</span> : <MathExpressionDisplay value={formatResultForDisplay(result, displayMode)} linear={displayMode.startsWith("LINE")}/>}</div>
          {menuOpen && <div className="mode-menu-backdrop" role="presentation" onClick={() => setMenuOpen(false)}><section className="mode-menu" role="dialog" aria-modal="true" aria-labelledby="mode-menu-title" onClick={event => event.stopPropagation()}><div className="mode-menu-heading"><div><span className="eyebrow">CHỌN CHẾ ĐỘ</span><h2 id="mode-menu-title">MENU</h2></div><button onClick={() => setMenuOpen(false)} aria-label="Đóng menu">×</button></div><div className="mode-menu-grid"><button onClick={() => setMenuOpen(false)}><span>01</span><strong>Tính toán</strong><small>Calculate</small></button><button className="available" onClick={() => { setMode("Complex"); setMenuOpen(false); }}><span>02</span><strong>Số phức</strong><small>Complex</small></button><button className="available" onClick={() => { setMode("Base-N"); setMenuOpen(false); }}><span>03</span><strong>Cơ số N</strong><small>Base-N</small></button><button className="available" onClick={() => { setMode("Matrix"); setMenuOpen(false); }}><span>04</span><strong>Ma trận</strong><small>Matrix</small></button><button className="available" onClick={() => { setMode("Vector"); setMenuOpen(false); }}><span>05</span><strong>Vector</strong><small>Vector</small></button><button className="available" onClick={() => { setMode("Statistics"); setMenuOpen(false); }}><span>06</span><strong>Thống kê</strong><small>Statistics</small></button><button className="available" onClick={() => { setMode("Distribution"); setMenuOpen(false); }}><span>07</span><strong>Phân phối</strong><small>Distribution</small></button><button className="available" onClick={() => { setMode("Table"); setMenuOpen(false); }}><span>08</span><strong>Bảng</strong><small>Table</small></button><button className="available" onClick={() => { setMode("Equation"); setMenuOpen(false); }}><span>09</span><strong>Phương trình</strong><small>Equation/Func</small></button><button className="available" onClick={() => { setMode("Inequality"); setMenuOpen(false); }}><span>10</span><strong>Bất phương trình</strong><small>Inequality</small></button><button className="available" onClick={() => { setMode("Verify"); setMenuOpen(false); }}><span>11</span><strong>Kiểm chứng</strong><small>Verify</small></button><button className="available" onClick={() => { setMode("Ratio"); setMenuOpen(false); }}><span>12</span><strong>Tỉ lệ</strong><small>Ratio</small></button></div></section></div>}
          {functionPanelOpen && <FunctionCalculations initialOperation={functionPanelOperation} angleUnit={angle} onClose={() => setFunctionPanelOpen(false)} />}
          {coordinatePanelOpen && <CoordinateConversionPanel initialOperation={coordinatePanelOperation} angleUnit={angle} onClose={() => setCoordinatePanelOpen(false)} onStore={(x, y) => setMemory(current => storeMemoryValue(storeMemoryValue(current, "x", formatResult(x)), "y", formatResult(y)))} />}
          {sexagesimalPanelOpen && <SexagesimalConversionPanel onClose={() => setSexagesimalPanelOpen(false)} />}
          {constantsPanelOpen && <ConstantsConversionsPanel initialTab={constantsPanelTab} onClose={() => setConstantsPanelOpen(false)} onInsert={value => { const source = justEvaluated ? "" : expression; const point = justEvaluated ? 0 : cursorPosition; const edited = insertAtCursor(source, point, value); setExpression(edited.expression); setCursorPosition(edited.cursor); setJustEvaluated(false); setFactorizationValue(null); setError(""); setConstantsPanelOpen(false); }} />}
          {calcPanelOpen && <CalcVariablePanel expression={expression} angleUnit={angle} memory={memory} answerMemory={answerMemory} previousAnswer={previousAnswer} onClose={() => setCalcPanelOpen(false)} onCalculate={(value, updatedMemory) => { setPreviousAnswer(answerMemory); setAnswerMemory(value); setResult(formatResultForDisplay(formatNumberDisplay(value, { mode: numberFormat, digits: numberDigits }), displayMode)); setMemory(updatedMemory); setHistory(current => [expression + " = " + value, ...current].slice(0, 30)); setJustEvaluated(true); setFactorizationValue(null); setError(""); setCalcPanelOpen(false); }} />}
          {remainderPanelOpen && <RemainderDivisionPanel initialDividend={remainderInitialDividend} onClose={() => setRemainderPanelOpen(false)} onComplete={(display, answer, remainder, dividend, divisor) => { setPreviousAnswer(answerMemory); setAnswerMemory(answer); setResult(display); if (remainder !== undefined) setMemory(current => storeMemoryValue(storeMemoryValue(current, "e", answer), "f", remainder)); setHistory(current => [`${dividend} ÷R ${divisor} = ${display}`, ...current].slice(0, 30)); setJustEvaluated(true); setFactorizationValue(null); setError(""); setRemainderPanelOpen(false); }} />}
          {solvePanelOpen && <SolvePanel expression={expression} angleUnit={angle} initialGuess={memory.x} onClose={() => setSolvePanelOpen(false)} onSolved={(root, display) => { setPreviousAnswer(answerMemory); setAnswerMemory(display); setResult(formatNumberDisplay(display, { mode: numberFormat, digits: numberDigits })); setMemory(current => storeMemoryValue(current, "x", display)); setHistory(current => [`${expression} SOLVE = ${display}`, ...current].slice(0, 30)); setJustEvaluated(true); setFactorizationValue(null); setError(""); setSolvePanelOpen(false); }} />}
          {setupPanelOpen && <SetupPanel initialMode={numberFormat} initialDigits={numberDigits} initialDisplayMode={displayMode} onClose={() => setSetupPanelOpen(false)} onApply={(format, digits, inputOutput) => { setNumberFormat(format); setNumberDigits(digits); setDisplayMode(inputOutput); setSetupPanelOpen(false); }} />}
        </div>
        <div className="keypad">
          {keyRows.map((row, ri) => ri === 0 ? <div className="key-row key-row-top" key={ri}>
            {[row[0], row[1]].map((key, ki) => <button key={"top-mod-" + ki} className={`key key-${key.kind} ${(key.label === "SHIFT" && shift) || (key.label === "ALPHA" && modifiers.alpha) ? "active" : ""}`} onClick={() => press(key)}><span className="key-primary">{key.label}</span></button>)}
            <div className="direction-pad" aria-label="Phím điều hướng">{row.slice(2, 6).map((key, ki) => <button key={"direction-" + ki} aria-label={key.label} className={`key key-nav direction-${key.label === "↑" ? "up" : key.label === "↓" ? "down" : key.label === "←" ? "left" : "right"}`} onClick={() => press(key)}><span className="key-primary">{key.label}</span></button>)}<span className="direction-center" /></div>
            {[row[6], row[7]].map((key, ki) => <button key={"top-right-" + ki} className={`key key-${key.kind}`} onClick={() => press(key)}>{key.shift && <small className="key-shift-label">{key.shift}</small>}<span className="key-primary">{key.label}</span></button>)}
          </div> : <div className={`key-row key-row-${row.length}`} key={ri}>{row.map((key, ki) => <button key={ri + "-" + ki} className={`key key-${key.kind} ${(key.label === "SHIFT" && shift) || (key.label === "ALPHA" && modifiers.alpha) || (key.label === "hyp" && hyperbolicArmed !== null) ? "active" : ""}`} onClick={() => press(key)}>{key.shift && <small className="key-shift-label">{key.shift}</small>}{key.alpha && <small className="key-alpha-label">{key.alpha}</small>}<span className="key-primary">{key.label}</span></button>)}</div>)}
        </div>
        <div className="calculator-foot"><span>Natural-V.P.A.M.</span><span>2nd edition</span></div>
      </div>
      <aside className="side-panel">
        <div className="panel-heading"><div><span className="eyebrow">WORKSPACE</span><h1>Lịch sử tính toán</h1></div><button className="clear-history" onClick={() => setHistory([])}>Xóa</button></div>
        {history.length ? <ol className="history-list">{history.map((item, i) => <li key={i}><button onClick={() => { const recalled = item.split(" = ")[0]; setExpression(recalled); setCursorPosition(recalled.length); setError(""); }}><span>{item.split(" = ")[0]}</span><strong>{item.split(" = ")[1]}</strong></button></li>)}</ol> : <div className="empty-history"><div className="history-icon">↶</div><strong>Chưa có phép tính</strong><p>Các phép tính gần đây sẽ xuất hiện ở đây.</p></div>}
        <div className="memory-panel"><strong>Bộ nhớ biến</strong><div className="memory-grid">{MEMORY_VARIABLES.map(variable => <div key={variable}><span>{variable.toUpperCase()}</span><b>{memory[variable]}</b></div>)}</div><small>Nhấn STO rồi ALPHA + phím có chữ đỏ để lưu kết quả hiện tại.</small></div><div className="panel-note"><span className="note-dot"/> Nhập bằng bàn phím máy tính hoặc nhấn trực tiếp các phím mô phỏng</div>
      </aside>
    </section>
    <footer className="page-footer"><span>fx-580VN X · Bản mô phỏng trên trình duyệt</span><span>Không phải sản phẩm chính thức của CASIO</span></footer>
  </main>;
}
