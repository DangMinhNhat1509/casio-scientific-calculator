import { getModeKeyHints } from "@/core/keyboard/mode-keymap";

export default function ModeKeyHints({ mode }: { mode: "Complex" | "Base-N" }) {
  return (
    <section className="mode-key-hints" aria-label={`Phím chức năng của chế độ ${mode}`}>
      <span className="mode-key-hints-title">PHÍM CHỨC NĂNG TRÊN FX-580VN X</span>
      <div className="mode-key-hints-list">
        {getModeKeyHints(mode).map(item => (
          <div className="mode-key-hint" key={item.key}>
            <kbd>{item.key}</kbd>
            <span>{item.function}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
