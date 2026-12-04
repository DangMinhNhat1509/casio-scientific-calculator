# Keyboard controller

This document records the keyboard behaviors implemented in the current milestone and separates them from functions still awaiting implementation.

## Verified behavior from the fx-580VN X manual

- SHIFT followed by a key selects the yellow secondary marking.
- ALPHA followed by a key selects the red secondary marking for a variable, constant, function, or symbol.
- Purple markings are available in Complex mode; blue markings are available in Base-N mode.
- Cursor left/right moves the insertion point. New input is inserted at that point.
- DEL removes the input immediately before the cursor; AC clears the current expression.
- The display shows SHIFT and ALPHA mode indicators.

References:
- [Official fx-580VN X Vietnamese manual — secondary key functions](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/before_using_calculator/getting_started/markings.html)
- [Official fx-580VN X Vietnamese manual — editing expressions](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/inputting_expressions_values/calculation_expression/correcting_expression.html)
- [Official fx-580VN X product specifications](https://www.casio.com/vn/scientific-calculators/product.FX-580VNX/)

## Current implementation

- A pure modifier controller models one-shot SHIFT, one-shot ALPHA, and SHIFT → ALPHA lock.
- A pure expression editor handles insertion, backspace, forward delete, and cursor movement.
- The on-screen keypad and physical keyboard shortcuts use the same input handler.
- The on-screen keypad layout has been rearranged to follow the fx-580VN X hardware layout.
- The decimal-point key maps SHIFT → Ran# and ALPHA → RanInt#; the 0 key maps SHIFT → Rnd; the Ans key maps SHIFT → %; the equals key maps SHIFT → FACT.
- hyp arms hyperbolic mode: the next sin/cos/tan inserts sinh/cosh/tanh. SHIFT + hyp arms inverse-hyperbolic mode and inserts asinh/acosh/atanh.
- OPTN opens the Function Calculations panel; the ∫ key opens its integration tab. ESC closes the panel.
- SHIFT + ( opens Pol; SHIFT + ) opens Rec. Converted results can be stored into variables X and Y.
- DRG cycles DEG → RAD → GRA; the angle status indicator displays D, R or G.
- SHIFT + MENU opens SETUP for Norm1, Norm2, Fix and Sci number formats; Fix/Sci precision is configurable from 0 to 9 digits.
- The °′″ key opens the decimal/sexagesimal conversion panel; ESC closes it.
- SHIFT + 7 opens CONST (47 scientific constants); SHIFT + 8 opens CONV (40 measurement conversion commands).
- CALC opens the variable-substitution dialog for the current expression; values are saved into variable memory.
- SHIFT + CALC opens SOLVE for the current f(x), starts from the current X memory value (or 1 if X is zero), and can store the approximate root back into X.
- SHIFT + ÷ opens the ÷R remainder-division panel; quotient/remainder are saved to E/F when remainder mode applies.
- a b/c inserts the fraction bar; S⇔D toggles a simple numeric result between decimal and a compact exact fraction when the denominator is at most 10,000.
- ENG displays the current numeric result using an exponent divisible by three; SHIFT + ENG restores the previous standard result display.

## Explicitly not complete

- The full per-key yellow/red alternate-function map is not yet complete; the random/rounding mappings are only the newly implemented subset.
- Complex/Base-N colored key functions are not implemented.
- Several physical keys are currently visual placeholders and do not execute their hardware behavior yet.
- The editor is still a linear text editor; MathI/MathO template editing and structural cursor navigation remain future work.

Do not describe this milestone as full keyboard or hardware parity.


## Recent keyboard completion

- The `ln` key now exposes its red ALPHA secondary label `e`.
- The `Ans` key now exposes its red ALPHA secondary label `PreAns`.
- The `M+` key now exposes the yellow SHIFT secondary label `M−` and subtracts the current answer from independent memory M.
- Independent-memory addition and subtraction use the exact `Rational` implementation; fractions are preserved instead of passing through floating-point arithmetic.
- The SHIFT/ALPHA controller tests cover the added red secondary entries and Alpha Lock behavior.

- The yellow SHIFT labels for (x^3), Abs, and (x!) are now visible and insert expressions supported by the exact evaluator.

- SHIFT+STO now enters RCL mode; pressing a red memory-variable key inserts that variable's stored exact value at the current cursor.

## Structured input templates

- Fraction entry inserts `()/()` and starts the cursor in the numerator.
- Power entry inserts `^()` and starts in the exponent.
- Square root, trigonometric, logarithmic, exponential, and random-function keys insert paired parentheses with the cursor inside.
- Hyperbolic function keys use the same paired-parenthesis template.
- Directional cursor movement can jump across fraction numerator/denominator boundaries and closing delimiters.

- SHIFT+`x^□` inserts `root()` for indexed roots; the evaluator validates integer indices and negative-radicand domains.
- SHIFT+`a b/c` toggles improper and mixed fractions using exact integer arithmetic.


## Fraction and paired-field cursor navigation

- Right-arrow at the numerator boundary crosses the fraction separator directly into the denominator field.
- Left-arrow from within a denominator field returns to the numerator boundary, including when the denominator contains multiple digits or nested expressions.
- The navigation logic checks the nearest fraction boundary and closing delimiter, so nested fractions do not accidentally jump across an outer field.
- Right/left navigation leaves exponent and function argument groups through their paired closing parenthesis.
- This is structural cursor navigation over the existing expression string; evaluator syntax and saved expression data remain unchanged.
