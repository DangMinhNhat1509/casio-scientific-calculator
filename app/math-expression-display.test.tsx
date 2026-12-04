import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MathExpressionDisplay from "./math-expression-display";

describe("MathI/MathO expression display", () => {
  it("renders a structured fraction template as MathML", () => {
    const html = renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "(12)/(5)" }));
    expect(html).toContain("math-fraction");
    expect(html).toContain("12");
    expect(html).toContain("5");
  });

  it("renders powers with a superscript node", () => {
    const html = renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "x^(3)" }));
    expect(html).toContain("math-power");
    expect(html).toContain("3");
  });

  it("renders square roots and cube roots with MathML root nodes", () => {
    expect(renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "sqrt(9)" }))).toContain("math-square-root");
    expect(renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "cbrt(8)" }))).toContain("math-cube-root");
  });

  it("keeps the cursor inside a multi-digit number", () => {
    const html = renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "1234", cursor: 2 }));
    expect(html.indexOf("math-cursor")).toBeGreaterThan(html.indexOf("12"));
    expect(html.indexOf("math-cursor")).toBeLessThan(html.indexOf("34"));
  });

  it("places the input cursor at the requested character position", () => {
    const html = renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "12+3", cursor: 2 }));
    expect(html.indexOf("math-cursor")).toBeLessThan(html.indexOf("math-operator"));
  });

  it("renders a simple fractional MathO result vertically", () => {
    const html = renderToStaticMarkup(createElement(MathExpressionDisplay, { value: "7/3" }));
    expect(html).toContain("math-fraction");
  });
});
