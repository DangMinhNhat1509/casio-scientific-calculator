# fx-580VN X Scientific Calculator

An independent browser-based scientific calculator project using the Casio fx-580VN X as its behavioral reference. This is not an official Casio product.

## Status

**Foundation phase in progress.** The current branch contains the responsive calculator shell, initial keypad interaction, a small expression evaluator, and starter regression tests. It does not yet reproduce the full fx-580VN X feature set or guarantee device-level numerical/display parity.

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
npm run build
```

## Reference material

- [Official fx-580VN X Vietnamese user manual](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/)
- [Official fx-580VN X product specifications](https://www.casio.com/vn/scientific-calculators/product.FX-580VNX/)

## Development principles

- No backend or database; deploy as a static web app on Vercel.
- Never use JavaScript `eval()` for expression parsing.
- Keep parser/evaluator, exact numeric representation, display formatting, key controller, modes, and persistence separated.
- Treat the official manual as the specification and maintain regression tests for every implemented behavior.
- Mark a feature complete only after behavior, numeric edge cases, input, display, tests, and production build all pass.

See [architecture](docs/architecture.md) and [acceptance gates](docs/acceptance.md).
