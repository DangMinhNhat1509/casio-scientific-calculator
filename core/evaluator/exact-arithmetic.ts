import { Rational } from "../numeric/rational";

export type ExpressionNode =
  | { type: "literal"; value: Rational }
  | { type: "unary"; operator: "+" | "-"; operand: ExpressionNode }
  | { type: "binary"; operator: "+" | "-" | "*" | "/" | "^"; left: ExpressionNode; right: ExpressionNode }
  | { type: "factorial"; operand: ExpressionNode }
  | { type: "percent"; operand: ExpressionNode }
  | { type: "call"; name: string; args: ExpressionNode[] }
  | { type: "variable"; name: string };

type Token =
  | { type: "number"; value: string }
  | { type: "name"; value: string }
  | { type: "operator"; value: string }
  | { type: "left" | "right" | "comma"; value: string };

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
    const name = rest.match(/^[a-zA-Z]+/);
    if (name) {
      raw.push({ type: "name", value: name[0] });
      index += name[0].length;
      continue;
    }
    const character = input[index];
    if ("+-*/^!%".includes(character)) raw.push({ type: "operator", value: character });
    else if (character === "(") raw.push({ type: "left", value: character });
    else if (character === ")") raw.push({ type: "right", value: character });
    else if (character === ",") raw.push({ type: "comma", value: character });
    else if (!/\s/.test(character)) throw new SyntaxError("Syntax ERROR");
    index++;
  }

  const tokens: Token[] = [];
  for (let i = 0; i < raw.length; i++) {
    const current = raw[i];
    const next = raw[i + 1];
    tokens.push(current);
    const endsValue = current.type === "number" || current.type === "right" ||
      (current.type === "operator" && (current.value === "!" || current.value === "%"));
    const startsValue = next?.type === "number" || next?.type === "left" || next?.type === "name";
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
    if (token.type === "name" && peek()?.type === "left") {
      take();
      const args: ExpressionNode[] = [];
      if (peek()?.type !== "right") {
        while (true) {
          args.push(expression(0));
          if (peek()?.type !== "comma") break;
          take();
        }
      }
      if (take()?.type !== "right") throw new SyntaxError("Syntax ERROR");
      return { type: "call", name: token.value.toLowerCase(), args };
    }
    if (token.type === "name" && /^[A-Z]$/.test(token.value)) {
      return { type: "variable", name: token.value.toLowerCase() };
    }
    if (token.type === "name" && token.value !== "pi" && token.value !== "e") {
      return { type: "variable", name: token.value.toLowerCase() };
    }
    throw new SyntaxError("Syntax ERROR");
  }

  function expression(minimumPrecedence: number): ExpressionNode {
    let left = primary();
    while (true) {
      const token = peek();
      if (token?.type === "operator" && (token.value === "!" || token.value === "%")) {
        take();
        left = token.value === "!"
          ? { type: "factorial", operand: left }
          : { type: "percent", operand: left };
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
  if (value.denominator !== 1n || value.numerator < 0n || value.numerator > 69n) {
    throw new RangeError("Math ERROR");
  }
  let result = 1n;
  for (let current = 2n; current <= value.numerator; current++) result *= current;
  return new Rational(result);
}

function integerArgument(value: Rational): bigint {
  if (value.denominator !== 1n) throw new RangeError("Math ERROR");
  return value.numerator;
}

function gcdInteger(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function floorRational(value: Rational): bigint {
  const quotient = value.numerator / value.denominator;
  return value.numerator < 0n && value.numerator % value.denominator !== 0n
    ? quotient - 1n
    : quotient;
}

function integerSquareRoot(value: bigint): bigint {
  if (value < 0n) throw new RangeError("Math ERROR");
  if (value < 2n) return value;
  let previous = value;
  let current = (previous + 1n) >> 1n;
  while (current < previous) {
    previous = current;
    current = (previous + value / previous) >> 1n;
  }
  return previous;
}

function evaluateCall(name: string, args: Rational[]): Rational {
  if (name === "abs" && args.length === 1) return args[0].abs();
  if (name === "int" && args.length === 1) return new Rational(args[0].numerator / args[0].denominator);
  if (name === "intg" && args.length === 1) return new Rational(floorRational(args[0]));
  if (name === "gcd" && args.length === 2) return new Rational(gcdInteger(integerArgument(args[0]), integerArgument(args[1])));
  if (name === "lcm" && args.length === 2) {
    const a = integerArgument(args[0]);
    const b = integerArgument(args[1]);
    return new Rational(a === 0n || b === 0n ? 0n : (a / gcdInteger(a, b)) * (b < 0n ? -b : b));
  }
  if (name === "mod" && args.length === 2) {
    const a = integerArgument(args[0]);
    const b = integerArgument(args[1]);
    if (b === 0n) throw new RangeError("Math ERROR");
    const divisor = b < 0n ? -b : b;
    return new Rational(((a % divisor) + divisor) % divisor);
  }
  if (name === "sqrt" && args.length === 1) {
    const value = args[0];
    if (value.numerator < 0n || value.numerator >= 10n ** 100n * value.denominator) throw new RangeError("Math ERROR");
    const numeratorRoot = integerSquareRoot(value.numerator);
    const denominatorRoot = integerSquareRoot(value.denominator);
    if (numeratorRoot * numeratorRoot !== value.numerator ||
      denominatorRoot * denominatorRoot !== value.denominator) {
      throw new Error("Unsupported exact operation");
    }
    return new Rational(numeratorRoot, denominatorRoot);
  }
  if ((name === "npr" || name === "ncr") && args.length === 2) {
    const n = integerArgument(args[0]);
    const r = integerArgument(args[1]);
    if (n < 0n || n >= 10n ** 10n || r < 0n || r > n || r >= 10n ** 10n) {
      throw new RangeError("Math ERROR");
    }
    const maximumResult = 10n ** 100n;
    if (name === "npr") {
      let result = 1n;
      for (let i = 0n; i < r; i++) {
        result *= n - i;
        if (result >= maximumResult) throw new RangeError("Math ERROR");
      }
      return new Rational(result);
    }
    const count = r > n - r ? n - r : r;
    let result = 1n;
    for (let i = 1n; i <= count; i++) {
      result = (result * (n - count + i)) / i;
      if (result >= maximumResult) throw new RangeError("Math ERROR");
    }
    return new Rational(result);
  }
  throw new Error("Unsupported exact operation");
}

export type ExactVariables = Readonly<Record<string, Rational>>;

export function evaluateExactNode(node: ExpressionNode, variables: ExactVariables = {}): Rational {
  if (node.type === "literal") return node.value;
  if (node.type === "variable") {
    const value = variables[node.name];
    if (!value) throw new Error("Unsupported exact operation");
    return value;
  }
  if (node.type === "unary") {
    const value = evaluateExactNode(node.operand, variables);
    return node.operator === "-" ? value.negate() : value;
  }
  if (node.type === "factorial") return factorial(evaluateExactNode(node.operand, variables));
  if (node.type === "percent") return evaluateExactNode(node.operand, variables).divide(new Rational(100n));
  if (node.type === "call") return evaluateCall(node.name, node.args.map(argument => evaluateExactNode(argument, variables)));

  const left = evaluateExactNode(node.left, variables);
  const right = evaluateExactNode(node.right, variables);
  switch (node.operator) {
    case "+": return left.add(right);
    case "-": return left.subtract(right);
    case "*": return left.multiply(right);
    case "/": return left.divide(right);
    case "^":
      if (right.denominator !== 1n) throw new Error("Unsupported exact operation");
      if (right.numerator > BigInt(Number.MAX_SAFE_INTEGER) ||
        right.numerator < BigInt(Number.MIN_SAFE_INTEGER)) throw new RangeError("Math ERROR");
      return left.pow(Number(right.numerator));
  }
}

export function evaluateExactArithmetic(source: string, variables: ExactVariables = {}): Rational {
  return evaluateExactNode(parseExpression(source), variables);
}
