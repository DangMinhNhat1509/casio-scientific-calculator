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
- [Official fx-580VN X Vietnamese manual â€” secondary key functions](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/before_using_calculator/getting_started/markings.html)
- [Official fx-580VN X Vietnamese manual â€” editing expressions](https://support.casio.com/global/vi/fx/manual/fx-580VNX_VI/inputting_expressions_values/calculation_expression/correcting_expression.html)
- [Official fx-580VN X product specifications](https://www.casio.com/vn/scientific-calculators/product.FX-580VNX/)

## Current implementation

- A pure modifier controller models one-shot SHIFT, one-shot ALPHA, and SHIFT â†’ ALPHA lock.
- A pure expression editor handles insertion, backspace, forward delete, and cursor movement.
- The on-screen keypad and physical keyboard shortcuts us¶»§q«^