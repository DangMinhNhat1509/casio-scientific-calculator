# Calculation mode engine status

This is an implementation inventory, not a claim of full fx-580VN X compatibility. The official manual lists 12 calculation modes. Core calculation engines below are being built independently and are not all connected to the calculator screen yet.

| Official mode | Engine currently present | Remaining work before acceptance |
|---|---|---|
| Calculate | AST parser, exact Rational arithmetic, common scientific functions, memory variables | Complete function catalogue, full display/format behavior, exact numeric range and key map |
| Complex | Complex arithmetic, conjugate, magnitude, argument, square root, exp/log/power | Browser editor now supports rectangular/polar input and output, DEG/RAD, and core operations; still needs full keyboard integration and hardware precision/display comparison |
| Base-N | Binary/octal/decimal/hex conversion, signed 32-bit integer arithmetic, two’s-complement negative values, AND/OR/XOR/XNOR/NOT/NEG | Browser editor and base conversion are connected; still needs full keypad mapping, model-specific formatting checks and physical-device comparison |
| Matrix | Exact add/subtract/multiply, scalar multiply, transpose, identity, determinant, inverse, trace, absolute value and integer powers; dimensions up to 4×4 | Browser editor and MatA–MatD persistence are connected; still needs physical-key/menu parity, additional manual edge cases and hardware comparison |
| Vector | 2D/3D add/subtract/scale, dot/cross, magnitude, unit vector, angle | Browser editor, VctA–VctD persistence and VctAns are connected; still needs physical-key/menu parity, further manual edge cases and hardware comparison |
| Statistics | Frequency-weighted descriptive statistics and linear regression | Browser data editor, 1-variable and linear regression workflows are connected; quadratic/log/exponential/power/inverse regressions, all model-specific commands and physical-device parity remain |
| Distribution | Normal PDF/CDF/inverse, binomial and Poisson PMF/CDF | Seven official distribution types now have a browser workflow, including Variable/List input for binomial and Poisson; still needs hardware precision and key/menu parity validation |
| Table | One- and two-function tables with x range, step and DEG/RAD | Browser editor for f(x), optional g(x), range, step and up to 200 computed rows is connected; keyboard navigation and device-specific edge cases remain |
| Equation/Func | Exact linear systems up to 4 unknowns; quadratic roots including complex roots | Browser workflows for 2–4 unknown simultaneous equations and quadratic/linear polynomial solving are connected; cubic/quartic, function solver and physical-device parity remain |
| Inequality | Exact linear inequality interval solver | Polynomial inequality modes and result-screen behavior |
| Verify | Exact expression comparison for =, ≠, <, >, ≤, ≥ | Browser comparison editor, DEG/RAD, TRUE/FALSE result and evaluated operands are connected; hardware-specific syntax and key parity remain |
| Ratio | Exact missing-term proportion solver for a:b = c:d | Browser editor supports selecting a/b/c/d as the unknown, dynamically maps the other three values, and returns exact rational results; hardware key/menu parity remains |

## Shared behavior already implemented

- BigInt-backed rational arithmetic for supported operations.
- DEG/RAD trig and a subset of hyperbolic/logarithmic functions.
- Nine named variables (A–F, x, y, z), independent M, Ans and PreAns values in persistent browser storage.
- Basic SHIFT/ALPHA modifier state and cursor-aware linear editing.
- On-screen keypad and physical keyboard share the same input handler.

## Explicit release blockers

- Most mode engines are library-level modules; All 12 official MENU modes now have a user-facing calculator or workspace; several modes still have incomplete function coverage and require hardware parity testing.
- The complete per-key SHIFT/ALPHA/Complex/Base-N mapping is not complete.
- MathI/MathO structural templates and Casio display rendering are not complete.
- Several model-specific numeric limits and edge cases still need official-manual regression coverage.
- No physical fx-580VN X comparison has been completed.
- The mode workspaces are implementation milestones, not a claim of full menu/key/display parity with the physical calculator.
- Vercel preview and production deployments are currently blocked by the project build-rate-limit response; resume after quota resets or the plan limit changes.

Do not merge or publish this as a completed fx-580VN X emulator until these blockers are closed.
