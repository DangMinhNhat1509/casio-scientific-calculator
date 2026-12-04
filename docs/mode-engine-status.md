# Calculation mode engine status

This is an implementation inventory, not a claim of full fx-580VN X compatibility. The official manual lists 12 calculation modes. The 12 mode workspaces are now connected to the calculator screen; this inventory tracks their current feature coverage and remaining fidelity work.

| Official mode | Engine currently present | Remaining work before acceptance |
|---|---|---|
| Calculate | AST parser, exact Rational arithmetic, scientific/trigonometric/hyperbolic functions with DEG/RAD/GRA modes, exact integer utilities, factorial/permutations/combinations, Ran#/RanInt#, Rnd, postfix percent, fraction/decimal display toggle, engineering notation display, persistent Norm1/Norm2/Fix/Sci number format setup, prime factorization, remainder division ÷R, numeric differentiation, Gauss–Kronrod integration, Σ, Π, Pol/Rec, decimal↔DMS conversion, all 47 scientific constants and 40 metric conversion commands | Remaining catalogue includes full CALC/SOLVE and additional display/format behaviors; full numeric range and complete key map remain |
| Complex | Complex arithmetic, conjugate, magnitude, argument, square root, exp/log/power | Browser editor now supports rectangular/polar input and output, DEG/RAD/GRA, and core operations; still needs full keyboard integration and hardware precision/display comparison |
| Base-N | Binary/octal/decimal/hex conversion, signed 32-bit integer arithmetic, two’s-complement negative values, AND/OR/XOR/XNOR/NOT/NEG | Browser editor and base conversion are connected; still needs full keypad mapping, model-specific formatting checks and physical-device comparison |
| Matrix | Exact add/subtract/multiply, scalar multiply, transpose, identity, determinant, inverse, trace, absolute value and integer powers; dimensions up to 4×4 | Browser editor and MatA–MatD persistence are connected; still needs physical-key/menu parity, additional manual edge cases and hardware comparison |
| Vector | 2D/3D add/subtract/scale, dot/cross, magnitude, unit vector, angle | Browser editor, VctA–VctD persistence and VctAns are connected; still needs physical-key/menu parity, further manual edge cases and hardware comparison |
| Statistics | Frequency-weighted descriptive statistics; linear, quadratic, logarithmic, exponential-e, exponential-ab, power and inverse regression | Seven regression models, frequency weighting, ŷ/x̂ prediction and browser data editor are connected; physical-device numeric comparison remains |
| Distribution | Normal PDF/CDF/inverse, binomial and Poisson PMF/CDF; stable normal-tail interval probability | Seven official distribution types have browser workflows, including Variable/List input for binomial and Poisson; high-precision normal CDF tail tests are present; hardware precision and key/menu parity remain |
| Table | One- and two-function tables with x range, step and DEG/RAD | Browser editor for f(x), optional g(x), range, step and up to 200 computed rows is connected; DEG/RAD/GRA trigonometric evaluation is supported; keyboard navigation and device-specific edge cases remain |
| Equation/Func | Exact linear systems up to 4 unknowns; polynomial roots for degrees 2–4, including complex roots; numerical Function Solver from an initial guess | Browser workflows for simultaneous systems, degree 2–4 polynomials and Newton Function Solver are connected; numerical edge cases and physical-device parity remain |
| Inequality | Exact linear inequality solver; real polynomial inequalities of degree 2–4 with strict/inclusive interval unions and repeated-root handling | Browser editor and solver support all four relation types, degree reduction, multiple intervals, isolated roots, No Solution and All Real Numbers; physical-device boundary formatting and numeric parity remain |
| Verify | Exact expression comparison for =, ≠, <, >, ≤, ≥ | Browser comparison editor, DEG/RAD/GRA, TRUE/FALSE result and evaluated operands are connected; hardware-specific syntax and key parity remain |
| Ratio | Exact missing-term proportion solver for a:b = c:d | Browser editor supports selecting a/b/c/d as the unknown, dynamically maps the other three values, and returns exact rational results; hardware key/menu parity remains |

## Shared behavior already implemented

- BigInt-backed rational arithmetic for supported operations.
- DEG/RAD trig and a subset of hyperbolic/logarithmic functions.
- Nine named variables (A–F, x, y, z), independent M, Ans and PreAns values in persistent browser storage.
- Basic SHIFT/ALPHA modifier state and cursor-aware linear editing.
- On-screen keypad and physical keyboard share the same input handler.

## Explicit release blockers

- All 12 official MENU modes have user-facing workspaces. Equation/Func includes polynomial degree 2–4 and numerical Function Solver; Inequality now includes polynomial degree 2–4. Several model-specific functions and hardware parity checks remain.
- The complete per-key SHIFT/ALPHA/Complex/Base-N mapping is not complete.
- MathI/MathO structural templates and Casio display rendering are not complete.
- Several model-specific numeric limits and edge cases still need official-manual regression coverage.
- No physical fx-580VN X comparison has been completed.
- The mode workspaces are implementation milestones, not a claim of full menu/key/display parity with the physical calculator.
- Vercel preview and production deployments are currently blocked by the project build-rate-limit response; resume after quota resets or the plan limit changes.

Do not merge or publish this as a completed fx-580VN X emulator until these blockers are closed.

## Mode-specific key references

- Complex mode exposes the ENG → i and ) → ∠ key labels; OPTN provides Conjg, Abs, Arg, ReP, and ImP.
- Base-N mode exposes DEC (x²), HEX (x^□), BIN (log), and OCT (ln); OPTN provides Neg, Not, AND, OR, XOR, and XNOR.
