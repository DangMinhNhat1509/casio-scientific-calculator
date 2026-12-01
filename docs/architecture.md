# fx-580VN X Calculator — Architecture

## Product contract
Browser-only scientific calculator modeled on Casio fx-580VN X. This is an independent educational simulation, not a Casio product. The official manual and product specification are the behavioral reference; visual and numerical parity must be validated, not assumed.

## Stack
- Next.js App Router + React + TypeScript; static export for Vercel.
- No API server, database, or server-side calculation dependency.
- Calculation engine is isolated in `core/`; UI must never use JavaScript `eval()`.
- Persistent settings/history will use versioned localStorage adapters.
- Vitest for core regression tests; Playwright for interaction and responsive tests.

## Layers
1. Presentation: calculator shell, LCD, keys, menus, history.
2. Input controller: physical keyboard, pointer/touch, SHIFT/ALPHA and navigation state.
3. Calculation engine: tokenizer, parser/AST, exact arithmetic, evaluator, mode-specific operations, display formatting and error mapping.
4. Modes: Calculate, Complex, Base-N, Matrix, Vector, Statistics, Distribution, Spreadsheet, Equation/Function, Inequality, Ratio.
5. Persistence: settings, variables, Ans/PreAns, independent memory and history.

## Numeric policy
- Preserve exact integer/rational arithmetic whenever the operation permits.
- Use controlled decimal precision for decimal and transcendental operations.
- Never round intermediate values merely to make the display look tidy.
- Separate internal numeric values from display formatting.
- Define domain, overflow, underflow, and precision behavior in tests.
- Exact arithmetic is implemented as a BigInt-backed Rational type and an AST evaluator for the supported arithmetic grammar. The UI calculation router uses it for supported expressions; trigonometric and logarithmic expressions still fall back to JavaScript number evaluation.
- The initial scientific evaluator still uses JavaScript number for transcendental functions and is not the final compatibility engine.

## Compatibility rule
Every modeled behavior must be linked to an official-manual section and a regression case. Hardware-derived expected outputs should be recorded separately from app outputs. Do not label a mode/function complete until input grammar, outputs, error cases, and UI interaction are tested.
