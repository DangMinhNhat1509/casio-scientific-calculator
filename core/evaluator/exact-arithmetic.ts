import { Rational } from "../numeric/rational";

export type ExpressionNode =
  | { type: "literal"; value: Rational }
  | { type: "unary"; operator: "+" | "-"; operand: ExpressionNode }
  | { type: "binary"; operator: "+" | "-" | "*" | "/" | "^"; left: ExpressionNode; right: ExpressionNode }
  | { type: "factorial"; operand: ExpressionNode };

type Token =
  | { type: "number"; value: string }
  | { type: "operator"; value: string }
  | { type: "left" | "right"; value: string };

function tokenize(source: string): Token[] {
  const input = source.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  const raw: Token[] = [];
  let index = 0;
  while (index < input.length) {
    const rest = input.slice(index);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      raw.push({ type: "number", value: number[0] });
      index += number[0].length;
      continue;
    }
    const character = input[index];
    if ("+-*/^!".includes(character)) raw.push({ type: "operator", value: character });
    else if (character === "(") raw.push({ type: "left", value: character });
    else if (character === ")") raw.push({ type: "right", value: character });
    else if (!/\s/.test(character)) throw new SyntaxError("Syntax ERROR");
    index++;
  }

  const tokens: Token[] = [];
  for (let i = 0; i < raw.length; i++) {
    const current = raw[i];
    const next = raw[i + 1];
    tokens.push(current);
    const endsValue = current.type === "number" || current.type === "right" ||
      (current.type === "operator" && current.value === "!");
    const startsValue = next?.type === "number" || next?.type === "left";
    if (endsValue && startsValue) tokens.push({ type: "operator", value: "*" });
  }
  return tokens;
}

export function parseExpression(source: string): ExpressionNode {
  const tokens = tokenize(source);
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const precedence: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 };

  function primary(): ExpressionNode {
    const token = take();
    if (!token) throw new SyntaxError("Syntax ERROR");
    if (token.type === "number") return { type: "literal", value: Rational.fromDecimal(token.value) };
    if (token.type === "operator" && (token.value === "+" || token.value === "-")) {
      return { type: "unary", operator: token.value, operand: expression(3) };
    }
    if (token.type === "left") {
      const value = expression(0);
      if (take()?.type !== "right") throw new SyntaxError("Syntax ERROR");
      return value;
    }
    throw new SyntaxError("Syntax ERROR");
  }

  function expression(minimumPrecedence: number): ExpressionNode {
    let left = primary();
    while (true) {
      const token = peek();
      if (token?.type === "operator" && token.value === "!") {
        take();
        left = { type: "factorial", operand: left };
        continue;
      }
      if (token?.type !== "operator" || precedence[token.value] === undefined ||
        precedence[token.value] < minimumPrecedence) break;
      take();
      const right = expression(token.value === "^" ? precedence[token.value] : precedence[token.value] + 1);
      left = {
        type: "binary",
        operator: token.value as "+" | "-" | "*" | "/" | "^",
        left,
        right
      };
    }
    return left;
  }

  if (tokens.length === 0) throw new SyntaxError("Syntax ERROR");
  const result = expression(0);
  if (position !== tokens.length) throw new SyntaxError("Syntax ERROR");
  return result;
}

function factorial(value: Rational): Rational {
  if (value.denominator !== 1n || value.numerator < 0n || value.numerator > 1000n) {
    throw new RangeError("Math ERROR");
  }
  let result = 1n;
  for (let current = 2n; current <= value.numerator; current++) result *= current;
  return new Rational(result);
}

export function evaluateExactNode(node: ExpressionNode): Rational {
  if (node.type === "literal") return node.value;
  if (node.type === "unary") {
    const value = evaluateExactNode(node.operand);
    return node.operator === "-" ? value.negate() : value;
  }
  if (node.type === "factorial") return factorial(evaluateExactNode(node.operand));

  const left = evaluateExactNode(node.left);
  const right = evaluateExactNode(node.right);
  switch (node.operator) {
    case "+": return left.add(right);
    case "-": return left.subtract(right);
    case "*": return left.multiply(right);
    case "/": return left.divide(right);
    case "^":
      if (right.denominator !== 1n || right.numerator > BigInt(Number.MAX_SAFE_INTEGER) ||
        right.numerator < BigInt(Number.MIN_SAFE_INTEGER)) throw new RangeError("Math ERROR");
      return left.pow(Number(right.numerator));
  }
}

export function evaluateExactArithmetic(source: string): Rational {
  return evaluateExactNode(parseExpression(source));
}
