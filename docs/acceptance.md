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
- Ran# returns a decimal from 0.000 to 0.999; RanInt#(1,6) returns an integer in the inclusive range.
- 2% = 0.02; 150 × 20% = 30; 660 ÷ 880% = 75.
- 2500 + 2500 × 15% = 2875; percentage calculations retain exact rational arithmetic.
- Rnd(10/3) rounds to 10 significant digits under the default Norm format; Int(−7/3) = −2 and Intg(−7/3) = −3.
- Prime factorization: 1014 → 2 × 3 × 13².
- Prime factorization: 4104676 → 2² × (1026169), preserving the fx-580VN X residual-factor display limit.
- Prime factorization accepts positive integers up to 9,999,999,999; zero, negative, decimal and larger inputs return Math ERROR.
- d/dx(x³) at x = 2 is approximately 12; d/dx(sin x) at x = 0 in RAD is approximately 1.
- ∫(x², 0, 3) is approximately 9; ∫(sin x, 0, π) in RAD is approximately 2.
- Σ(x + 1, 1, 5) = 20; Σ(x², 1, 4) = 30.
- Π(x + 1, 1, 5) = 720; Π(x, 1, 5) = 120.
- Pol(√2, √2) in DEG returns r = 2 and θ = 45°.
- Pol(√3, 1) in RAD returns r = 2 and θ = π/6.
- Rec(√2, 45°) returns x = 1 and y = 1; results can be stored in variables X and Y.
- 2.255° converts to 2° 15′ 18.00″.
- 2° 15′ 18″ converts to 2.255°; negative sub-degree angles retain their sign.
- Setup Norm1: 0.001 displays in scientific notation; Norm2 keeps 0.001 in normal notation.
- Setup Fix 2: 2.3456 displays as 2.35; Fix 4: 2.3 displays as 2.3000.
- Setup Sci 2: 12345 displays as 1.23e+4.
- Number-format settings persist across reloads and apply to Calculate, CALC and SOLVE results.
- ENG: 12345 displays as 12.345×10³; 0.000123 displays as 123×10⁻⁶. SHIFT + ENG restores the prior standard result display.
- S⇔D: 1/2 toggles to 0.5; 0.125 toggles to 1/8; 1/3 toggles to 0.333333333333 and does not convert to an oversized fraction.
- The a b/c key inserts a fraction bar into the current expression.
- ÷R: 5 ÷R 2 returns quotient 2 and remainder 1; E = 2 and F = 1.
- ÷R: 5.5 ÷R 2 returns quotient 2 and remainder 1.5.
- ÷R: exact divisions, negative operands, zero quotient and out-of-range operands fall back to ordinary division; division by zero returns Math ERROR.
- SOLVE: f(x) = x² − 2 with initial guess 1.5 converges to √2 within 1e−9 and stores the root in X.
- SOLVE: f(x) = sin(x), DEG, initial guess 3 converges to 0.
- Angle mode cycles DEG → RAD → GRA → DEG; sin(100) in GRA = 1, cos(200) in GRA = −1, asin(1) in GRA = 100.
- Complex Arg(i) in GRA = 100 gon; polar input r = 2, θ = 100 gon converts to −2i.
- Table mode evaluates sin(100) in GRA = 1 and Verify mode confirms sin(100) = 1 in GRA.
- Pol(1,1) in GRA returns r = √2 and θ = 50 gon; Rec(2,50) in GRA returns x = y = √2.
- hyp + sin/cos/tan inserts sinh/cosh/tanh; SHIFT + hyp + sin/cos/tan inserts asinh/acosh/atanh.
- sinh(0) = 0; cosh(0) = 1; asinh(1) matches the standard inverse-hyperbolic value.
- CALC: for 3A + B, A = 5 and B = 10 returns 25; changing A = 10 and B = 20 returns 50.
- CALC: for 2x + 3y, x = 5 and y = 10 returns 40; values are persisted to variable memory.
- Variable extraction does not confuse lowercase e, function names or scientific notation such as 1E−3 with the uppercase E variable.
- The scientific constants catalogue contains all 47 fx-580VN X entries, including c₀ = 299792458 and NA = 6.022140857 × 10²³.
- The metric conversion catalogue contains all 40 commands across Length, Area, Volume, Mass, Velocity, Pressure, Energy, Power and Temperature.
- 5 cm → in is approximately 1.968503937; 100 g → oz is approximately 3.527396584.
- −31°C → °F = −23.8°F; 32°F → °C = 0°C.
- Σ uses integer bounds −1e10 < a ≤ b < 1e10; Π uses 0 ≤ a ≤ b < 1e10. Browser evaluation applies safety iteration caps.
- division by zero and invalid domains return mapped calculator errors
- malformed expressions never crash the app

## Matrix and Vector regression examples
- Matrix: MatA = [[1, 2], [3, 4]], MatB = [[5, 6], [7, 8]]; verify A + B, A × B, det(A) = -2, A⁻¹, transpose, scalar multiply and A².
- Matrix: determinant, inverse and trace reject non-square dimensions; singular inverse returns Math ERROR.
- Vector: VctA = [1, 2, 3], VctB = [3, 2, 1]; verify A + B, A − B, A · B = 10, A × B = [-4, 8, -4].
- Vector: [3, 4] magnitude = 5, unit vector = [0.6, 0.8], angle to [4, -3] = 90°; RAD mode returns π/2.
- Vector: mismatched dimensions, 2D cross product and zero-vector normalization return mapped calculator errors.

## Ratio regression examples
- For a:b = c:d with a = 2, b = 3, c = 4, missing d returns 6.
- Missing a with b = 2, c = 3, d = 4 returns 3/2.
- Missing b with a = 2, c = 3, d = 4 returns 8/3.
- Missing c with a = 2, b = 3, d = 4 returns 8/3.
- Results preserve exact fractions and division-by-zero cases return Math ERROR.

## Verify regression examples
- 2 + 3 = 5 returns TRUE; 2 + 3 = 6 returns FALSE.
- 1/3 = 2/6 returns TRUE using exact rational comparison.
- sin(30) = 0.5 in DEG and sin(π/6) = 0.5 in RAD.
- All six relations (=, ≠, <, >, ≤, ≥) compare evaluated expressions, not source strings.
- Missing operands and malformed expressions return Syntax ERROR without crashing.

## Inequality regression examples
- 2x − 6 < 0 gives x < 3, interval (−∞, 3).
- −2x + 6 ≤ 0 reverses direction and gives x ≥ 3, interval [3, +∞).
- 0x − 1 < 0 gives all real numbers; 0x + 1 < 0 gives the empty set.
- Strict and inclusive relations preserve open/closed interval endpoints.
- Fractional coefficients return exact rational boundaries for the retained linear solver.
- Polynomial Inequality: x² + 2x − 3 < 0 returns −3 < x < 1; ≤ includes both roots.
- Polynomial Inequality: x² < 0 returns No Solution; x² ≤ 0 returns x = 0; x² > 0 returns two open intervals.
- Polynomial Inequality: 2x³ − 3x² ≥ 0 returns x = 0 or x ≥ 1.5.
- Polynomial Inequality: x⁴ − 5x² + 4 ≤ 0 returns [−2, −1] ∪ [1, 2].
- Zero leading coefficients reduce the effective degree; constant true/false inequalities return All Real Numbers/No Solution.

## Equation/Func regression examples
- 2x + y = 5 and x − y = 1 gives x = 2, y = 1.
- A 3-variable or 4-variable nonsingular linear system returns exact rational solutions.
- x² − 5x + 6 = 0 returns roots 2 and 3.
- x² + 1 = 0 returns roots +i and −i.
- x³ − 6x² + 11x − 6 = 0 returns roots 1, 2 and 3.
- x⁴ − 5x² + 4 = 0 returns roots −2, −1, 1 and 2.
- x⁴ + 1 = 0 returns four complex roots with real/imaginary parts approximately ±0.70710678.
- Repeated roots such as (x − 1)⁴ = 0 return four roots at x = 1 within numeric tolerance.
- Function Solver: f(x) = x² − 2 with initial guess 1.5 converges to √2 within 1e−9.
- Function Solver: f(x) = sin(x), DEG, initial guess 3 converges to 0.
- Function Solver uses Newton iteration and returns Math ERROR for no convergence or unsupported real-root cases.
- 2x − 8 = 0 is treated as a linear equation and returns x = 4.
- Singular systems and equations with no valid degree return Math ERROR.

## Table regression examples
- f(x) = x² + 1, start = −2, end = 2, step = 1 produces x = −2, −1, 0, 1, 2 and f(x) = 5, 2, 1, 2, 5.
- f(x) = sin(x), g(x) = cos(x), 0 to 90 step 45 in DEG produces (0,0), (0.707106781187,0.707106781187), (1,0).
- Negative step works only when start > end; zero step, wrong direction and more than 200 rows return range errors.
- Invalid f(x) or g(x) expressions return calculator errors without crashing the editor.

## Statistics regression examples
- Linear regression: x = [1,2,3,4], y = [3,5,7,9] returns a = 1, b = 2.
- Quadratic regression: y = 2 + 3x + 4x² returns a = 2, b = 3, c = 4.
- Logarithmic: x = [1,e,e²], y = [2,4,6] returns a = 2, b = 2.
- Exponential e: y = 3eˣ returns a = 3, b = 1.
- Exponential ab: y = 2·3ˣ returns a = 2, b = 3.
- Power: y = 2x² returns a = 2, b = 2.
- Inverse: y = 2 + 3/x returns a = 2, b = 3.
- Weighted regression must match the equivalent data set expanded by frequency.
- Logarithmic/exponential/power/inverse models reject inputs outside their mathematical domains.

## Distribution regression examples
- Normal PD: x = 36, σ = 2, μ = 35 gives approximately 0.1760326634.
- Normal CD: P(−1.96 ≤ X ≤ 1.96) for standard normal is approximately 0.95.
- Normal CD: P(8 ≤ Z ≤ 9) remains nonzero at approximately 6.2198319859 × 10⁻¹⁶; the symmetric negative-tail interval returns the same probability.
- Inverse Normal: Area = 0.975, μ = 0, σ = 1 gives approximately 1.95996.
- Binomial PD: N = 15, p = 0.6, x = 10 gives approximately 0.18594.
- Binomial CD: N = 15, p = 0.6, x = 14 gives approximately 0.99952982.
- Poisson PD: λ = 2, x = 2 gives approximately 0.270670566; CD gives approximately 0.676676416.
- Binomial/Poisson List mode accepts up to 45 x values and reports per-row ERROR for invalid x values.
- σ ≤ 0, invalid probability, non-integer x/N and invalid parameter ranges return calculator errors.

## Statistics regression examples
- 1-Variable: enter values 1, 2, 3, 4, 5 with Freq 1; n = 5, Σx = 15, x̄ = 3.
- Frequency weighting: [1, 2, 3] with Freq [2, 1, 2] must match repeated data [1, 1, 2, 3, 3].
- Linear regression: x = [1, 2, 3, 4], y = [3, 5, 7, 9]; a = 1, b = 2, r = 1.
- Regression prediction: x = 5 gives ŷ = 11; y = 11 gives x̂ = 5.
- Empty data, mismatched x/y rows, negative/non-integer frequencies and zero total frequency return Data ERROR.

## Base-N regression examples
- DEC 30 converts to BIN 11110, OCT 36 and HEX 1E.
- HEX 1F + 1 = 20; OCT 7 + 1 = 10; BIN 1 + 1 = 10.
- BIN 1010 and 1100 = 1000; XOR = 110; XNOR uses the 32-bit result width.
- NOT(0) = −1; in HEX it displays FFFFFFFF and in BIN 32 one-bits.
- −1 converts to HEX FFFFFFFF, OCT 37777777777 and 32-bit BIN all ones.
- Invalid digits return Syntax ERROR; values outside signed 32-bit range return Math ERROR.
- Fractions and exponent notation are not accepted in Base-N.

## Complex regression examples
- (2 + 3i) + (1 − 4i) = 3 − i.
- (2 + 3i) × (1 − 4i) = 14 − 5i.
- (1 + i) ÷ (1 − i) = i; division by 0 returns Math ERROR.
- Conjg(2 + 3i) = 2 − 3i; Abs(3 + 4i) = 5; Arg(i) = 90° in DEG.
- √(−4) = 2i; exp(ln(2 + 3i)) returns 2 + 3i within floating-point tolerance.
- Switching rectangular/polar input and DEG/RAD preserves the represented complex values.
- Switching rectangular/polar output reformats the current result without recalculating the operation.

## Phase plan
- P0: repository, architecture, design tokens, responsive physical-keyboard shell.
- P1: parser/AST, exact rational arithmetic, display formatting, core scientific functions.
- P2: faithful key controller, SHIFT/ALPHA, menus, replay, variables, memory, settings.
- P3: advanced modes and their editors/calculators.
- P4: manual-based regression, hardware comparison, accessibility, deployment verification.
