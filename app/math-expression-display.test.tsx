import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MathExpressionDisplay from "./math-expression-display";

describe("MathI/MathO expression display", () => {
  it("renders a structured fraction template as MathML", () => {
    const html = renderToStaticMarkup(<MathExpressionDisplay value="(12)/(5)" />);
    expect(html).toContain("<mfrac>");
    expect(html).toContain("<mn>12</mn>");
    expect(html).toContain("<mn>5</mn>");
  });

  it("renders powers with a superscript node", () => {
    const html = renderToStaticMarkup(<MathExpressionDisplay value="x^(3)" />);
    expect(html).toContain("<msup>");
    expect(html).toContain("<mn>3</mn>");
  });

  it("renders square roots and cube roots with MathML root nodes", () => {
    expect(renderToStaticMarkup(<MathExpressionDisplay value="sqrt(9)" />)).toContain("<msqrt>");
    expect(renderToStaticMarkup(<MathExpressionDisplay value="cbrt(8)" />)).toContain("<mroot>");
  });

  it("places the input cursor at the requested character position", () => {
    const html = renderToStaticMarkup(<MathExpressionDisplay value="12+3" cursor={2} />);
    expect(html.indexOf("math-cursor")).toBeLessThan(html.indexOf("<mo>+</mo>"));
  });

  it("renders a simple fractional MathO result vertically", () => {
    const html = renderToStaticMarkup(<MathExpressionDisplay value="7/3" />);
    expect(html).toContain("<mfrac>");
  });
});
