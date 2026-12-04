const MAX_CALCULATOR_MAGNITUDE = 9.999999999e99;
const MAX_EXPONENT_INPUT = 230.2585092;

type Token = { kind: "number" | "name" | "operator" | "left" | "right" | "comma"; value: string };
export type AngleUnit = "DEG" | "RAD" | "GRA";

const functions: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sqrt: Math.sqrt, cbrt: Math.cbrt, root: Math.sqrt, abs: Math.abs,
  log: Math.log10, ln: Math.log, exp: Math.exp,
  rnd: value => Number(value.toPrecision(10)),
  int: Math.trunc, intg: Math.floor,
  ran: value => value, ranint: value => value
};

function tokenize(source: string): Token[] {
  const input = source.replace(/ranint#/gi, "ranint").replace(/ran#/gi, "ran")
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi");
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const rest = input.slice(i);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) { tokens.push({ kind: "number", value: number[0] }); i += number[0].length; continue; }
    const name = rest.match(/^[a-zA-Z]+/);
    if (name) { tokens.push({ kind: "name", value: name[0] }); i += name[0].length; continue; }
    const ch = input[i];
    if ("+-*/^!%".includes(ch)) tokens.push({ kind: "operator", value: ch });
    else if (ch === "(") tokens.push({ kind: "left", value: ch });
    else if (ch === ")") tokens.push({ kind: "right", value: ch });
    else if (ch === ",") tokens.push({ kind: "comma", value: ch });
    else if (!/\s/.test(ch)) throw new Error("Syntax ERROR");
    i++;
  }
  // Insert implicit multiplication, e.g. 2pi and 2(3+4).
  const expanded: Token[] = [];
  for (let j = 0; j < tokens.length; j++) {
    const a = tokens[j], b = tokens[j + 1];
    expanded.push(a);
    if (b && (a.kind === "number" || (a.kind === "name" && !Object.prototype.hasOwnProperty.call(functions, a.value.toLowerCase())) || a.kind === "right" || (a.kind === "operator" && (a.value === "!" || a.value === "%"))) &&
      (b.kind === "number" || b.kind === "name" || b.kind === "left")) expanded.push({ kind: "operator", value: "*" });
  }
  return expanded;
}

function validateFunctionArgument(name: string, value: number, angleUnit: AngleUnit): void {
  const absolute = Math.abs(value);
  const angleLimit = angleUnit === "DEG" ? 9e9 : angleUnit === "GRA" ? 1e10 : 157079632.7;
  if (["sin", "cos", "tan"].includes(name)) {
    if (absolute >= angleLimit) throw new Error("Math ERROR");
    if (name === "tan") {
      const halfTurn = angleUnit === "DEG" ? 90 : angleUnit === "GRA" ? 100 : Math.PI / 2;
      const fullTurn = halfTurn * 2;
      const singularity = halfTurn + Math.round((value - halfTurn) / fullTurn) * fullTurn;
      const tolerance = 8 * Number.EPSILON * Math.max(1, Math.abs(singularity));
      if (Math.abs(value - singularity) <= tolerance) throw new Error("Math ERROR");
    }
    return;
  }
  if ((name === "asin" || name === "acos") && absolute > 1) throw new Error("Math ERROR");
  if ((name === "log" || name === "ln") && (value <= 0 || value > MAX_CALCULATOR_MAGNITUDE)) throw new Error("Math ERROR");
  if (name === "exp" && (value < -MAX_CALCULATOR_MAGNITUDE || value > MAX_EXPONENT_INPUT)) throw new Error("Math ERROR");
  if (name === "sqrt" && (value < 0 || value >= 1e100)) throw new Error("Math ERROR");
  if (name === "cbrt" && absolute >= 1e100) throw new Error("Math ERROR");
  if (name === "atan" && absolute > 9.999999999e99) throw new Error("Math ERROR");
  if ((name === "sinh" || name === "cosh") && absolute > 230.2585092) throw new Error("Math ERROR");
  if (name === "tanh" && absolute > 9.999999999e99) throw new Error("Math ERROR");
  if (name === "asinh" && absolute > 4.999999999e99) throw new Error("Math ERROR");
  if (name === "acosh" && (value < 1 || value > 4.999999999e99)) throw new Error("Math ERROR");
  if (name === "atanh" && absolute > 0.9999999999) throw new Error("Math ERROR");
}

export function evaluateExpression(source: string, angleUnit: AngleUnit = "DEG", variables: Readonly<Record<string, number>> = {}): number {
  const tokens = tokenize(source);
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  const toRadians = (x: number) => angleUnit === "DEG" ? x * Math.PI / 180 : angleUnit === "GRA" ? x * Math.PI / 200 : x;
  const fromRadians = (x: number) => angleUnit === "DEG" ? x * 180 / Math.PI : angleUnit === "GRA" ? x * 200 / Math.PI : x;
  const precedence: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 };
  function primary(): number {
    const token = take();
    if (!token) throw new Error("Syntax ERROR");
    if (token.kind === "number") return Number(token.value);
    if (token.kind === "operator" && (token.value === "+" || token.value === "-")) {
      const value = expression(3);
      return token.value === "-" ? -value : value;
    }
    if (token.kind === "left") {
      const value = expression(0);
      if (take()?.kind !== "right") throw new Error("Syntax ERROR");
      return value;
    }
    if (token.kind === "name") {
      const functionName = token.value.toLowerCase();
      if (functionName === "ran" && peek()?.kind !== "left") {
        return Math.floor(Math.random() * 1000) / 1000;
      }
      if (functionName === "ran" && peek()?.kind === "left") {
        take();
        if (take()?.kind !== "right") throw new Error("Syntax ERROR");
        return Math.floor(Math.random() * 1000) / 1000;
      }
      if (functionName === "pi") return Math.PI;
      if (Object.prototype.hasOwnProperty.call(variables, token.value.toLowerCase()) && token.value !== "e") return variables[token.value.toLowerCase()];
      if (token.value.toLowerCase() === "e" && token.value === "e") return Math.E;
      const fn = functions[functionName];
      if (!fn) throw new Error("Syntax ERROR");
      const args: number[] = [];
      if (peek()?.kind === "left") {
        take();
        if (functionName === "ran" && peek()?.kind === "right") {
          take();
          return Math.floor(Math.random() * 1000) / 1000;
        }
        args.push(expression(0));
        while (peek()?.kind === "comma") {
          take();
          args.push(expression(0));
        }
        if (take()?.kind !== "right") throw new Error("Syntax ERROR");
      } else {
        args.push(primary());
      }
      if (functionName === "ranint" && args.length === 2) {
        const [minimum, maximum] = args;
        if (!Number.isInteger(minimum) || !Number.isInteger(maximum) || minimum >= maximum ||
          Math.abs(minimum) >= 1e10 || Math.abs(maximum) >= 1e10 || maximum - minimum >= 1e10) {
          throw new Error("Math ERROR");
        }
        return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
      }
      if (functionName === "log" && args.length === 2) {
        if (args[0] <= 0 || args[0] > MAX_CALCULATOR_MAGNITUDE || args[1] <= 0 || args[1] === 1) throw new Error("Math ERROR");
        return Math.log(args[0]) / Math.log(args[1]);
      }
      if (functionName === "root" && args.length === 2) {
        const [index, radicand] = args;
        if (!Number.isInteger(index) || index === 0 || Math.abs(index) > 99 ||
          Math.abs(radicand) > MAX_CALCULATOR_MAGNITUDE || (radicand < 0 && Math.abs(index) % 2 === 0)) {
          throw new Error("Math ERROR");
        }
        const root = Math.sign(radicand) * Math.pow(Math.abs(radicand), 1 / index);
        if (!Number.isFinite(root) || Math.abs(root) > MAX_CALCULATOR_MAGNITUDE) throw new Error("Math ERROR");
        return root;
      }
      if (args.length !== 1) throw new Error("Syntax ERROR");
      let arg = args[0];
      if (functionName === "ranint") throw new Error("Syntax ERROR");
      validateFunctionArgument(functionName, arg, angleUnit);
      if (["sin", "cos", "tan"].includes(functionName)) arg = toRadians(arg);
      let result = fn(arg);
      if (["sin", "cos", "tan"].includes(functionName) && Math.abs(result) < 1e-15) result = 0;
      return ["asin", "acos", "atan"].includes(functionName) ? fromRadians(result) : result;
    }
    throw new Error("Syntax ERROR");
  }
  function expression(min: number): number {
    let left = primary();
    while (true) {
      const token = peek();
      if (token?.kind === "operator" && token.value === "!") {
        take();
        if (!Number.isInteger(left) || left < 0 || left > 69) throw new Error("Math ERROR");
        let result = 1; for (let n = 2; n <= left; n++) result *= n;
        left = result; continue;
      }
      if (token?.kind === "operator" && token.value === "%") {
        take(); left /= 100; continue;
      }
      if (!token || token.kind !== "operator" || precedence[token.value] === undefined || precedence[token.value] < min) break;
      take();
      const p = precedence[token.value];
      const right = expression(token.value === "^" ? p : p + 1);
      if (token.value === "+") left += right;
      else if (token.value === "-") left -= right;
      else if (token.value === "*") left *= right;
      else if (token.value === "/") { if (right === 0) throw new Error("Math ERROR"); left /= right; }
      else left = Math.pow(left, right);
    }
    return left;
  }
  if (!tokens.length) throw new Error("Syntax ERROR");
  const result = expression(0);
  if (position !== tokens.length) throw new Error("Syntax ERROR");
  if (!Number.isFinite(result) || Math.abs(result) > MAX_CALCULATOR_MAGNITUDE) throw new Error("Math ERROR");
  return Object.is(result, -0) ? 0 : result;
}

export function formatResult(value: number): string {
  if (Number.isInteger(value) && Math.abs(value) < 1e12) return String(value);
  return Number(value.toPrecision(12)).toString();
}
