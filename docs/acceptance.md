# Acceptance gates

A feature is accepted only when all relevant gates pass.

1. **Behavior** — follows the fx-580VN X manual for supported input forms, precedence, mode state, key semantics, and errors.
2. **Numerics** — exact fractions where supported; documented tolerance for floating-point functions; no hidden intermediate rounding.
3. **Input** — keypad, mouse/touch, and physical keyboard share one input controller; cursor editing and undo/replay behave consistently.
4. **Display** — MathI/MathO and DecimalO formatting, fraction/decimal switching, exponent notation, status indicators, and overflow are tested.
5. **Modes** — mode-specific menus, variables, data editors, and transitions are tested independently.
6. **Quality** — unit tests, interaction tests, typecheck, lint, production build, responsive checks, and zero uncaught console errors.
7. **Release** — preview deployment tested on desktop and mobile before production promotion.

## Initial regression examples
- 2 + 3 × 4 = 14
- (2 + 3) × 4 = 20
- -2² = -4; (-2)² = 4
- 2^3^2 follows the reference model's exponent associativity
- sin(30) in DEG = 0.5
- sin(π/6) in RAD = 0.5
- 5! = 120; 10P3 = 720; 10C3 = 120
- division by zero and invalid domains return mapped calculator errors
- malformed expressions never crash the app

## Matrix and Vector regression examples
- Matrix: MatA = [[1, 2], [3, 4]], MatB = [[5, 6], [7, 8]]; verify A + B, A × B, det(A) = -2, A⁻¹, transpose, scalar multiply and A².
- Matrix: determinant, inverse and trace reject non-square dimensions; singular inverse returns Math ERROR.
- Vector: VctA = [1, 2, 3], VctB = [3, 2, 1]; verify A + B, A − B, A · B = 10, A × B = [-4, 8, -4].
- Vector: [3, 4] magnitude = 5, unit vector = [0.6, 0.8], angle to [4, -3] = 90°; RAD mode returns π/2.
- Vector: mismatched dimensions, 2D cross product and zero-vector normalization return mapped calculator errors.

## Phase plan
- P0: repository, architecture, design tokens, responsive physical-keyboard shell.
- P1: parser/AST, exact rational arithmetic, display formatting, core scientific functions.
- P2: faithful key controller, SHIFT/ALPHA, menus, replay, variables, memory, settings.
- P3: advanced modes and their editors/calculators.
- P4: manual-based regression, hardware comparison, accessibility, deployment verification.
