# fx-580VN X Scientific Calculator

An independent browser-based scientific calculator project using the Casio fx-580VN X as its behavioral reference. This is not an official Casio product.

## Current milestone

**Foundation + first exact-arithmetic slice.** The current feature branch includes:

- Responsive handheld-style calculator shell and starter keypad interaction.
- A tokenizer/AST parser for arithmetic expressions.
- BigInt-backed rational arithmetic with exact decimal parsing and fraction reduction.
- An exact evaluator for supported arithmetic, integer powers, implicit multiplication, factorial, perfect-square roots, absolute values, permutations, and combinations.
- A calculation router that uses exact arithmetic for supported expressions and falls back to the initial scientific evaluator for trigonometry and logarithms.
- Scientific evaluator supports DEG/RAD trig, inverse/hyperbolic functions, logarithms, roots, Ran#/RanInt# random generation, Rnd rounding and integer-part functions.
- Initial regression coverage for parser rules, exact fractions, decimal inputs, DEG/RAD trigonometry, factorial, random generation, rounding, and error cases.

This is not full fx-580VN X parity. The current keyboard milestone now includes modifier-state handling and cursor-aware linear editing, but the full per-key SHIFT/ALPHA map, structural MathI/MathO editing, display formatting, numerical range, and advanced modes still require implementation and validation against the official manual and reference hardware. See [keyboard controller status](docs/keyboard-controller.md) for the implemented behavior and explicit gaps.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Quality commands

```bash
npm test
npm run typecheck
npm run lint
npm audit
npm run build
```

## Reference material

- [Official fx-580VN X Vietnamese user manual](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/)
- [Official fx-580VN X product specifications](https://www.casio.com/vn/scientific-calculators/product.FX-580VNX/)

## Development principles

- No backend or database; deploy as a static web app on Vercel.
- Never use JavaScript `eval()` for expression parsing.
- Keep parser/AST, exact numeric representation, scientific evaluator, display formatting, key controller, modes, and persistence separated.
- Treat the official manual as the specification and maintain regression tests for every implemented behavior.
- Mark a feature complete only after behavior, numeric edge cases, input, display, tests, dependency audit, and production build all pass.

See [architecture](docs/architecture.md), [acceptance gates](docs/acceptance.md), [keyboard controller status](docs/keyboard-controller.md), and [calculation mode engine status](docs/mode-engine-status.md).
