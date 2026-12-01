function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function pow10(power: number): bigint {
  if (!Number.isInteger(power) || power < 0 || power > 10000) {
    throw new RangeError("Decimal scale is out of range");
  }
  return 10n ** BigInt(power);
}

/** Immutable exact rational number backed by BigInt. */
export class Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;

  constructor(numerator: bigint, denominator: bigint = 1n) {
    if (denominator === 0n) throw new RangeError("Division by zero");
    const sign = denominator < 0n ? -1n : 1n;
    const divisor = gcd(numerator, denominator);
    this.numerator = (numerator / divisor) * sign;
    this.denominator = (denominator / divisor) * sign;
  }

  static fromInteger(value: bigint | number): Rational {
    if (typeof value === "number" && !Number.isSafeInteger(value)) {
      throw new RangeError("Value must be a safe integer");
    }
    return new Rational(BigInt(value));
  }

  /** Parses ordinary or scientific decimal notation without floating-point conversion. */
  static fromDecimal(source: string): Rational {
    const match = source.trim().match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
    if (!match || (!match[2] && !match[3])) throw new SyntaxError("Invalid decimal");
    const sign = match[1] === "-" ? -1n : 1n;
    const whole = match[2] || "0";
    const fraction = match[3] || "";
    const exponent = Number(match[4] || "0");
    if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 10000) {
      throw new RangeError("Exponent is out of range");
    }
    const digits = BigInt((whole + fraction).replace(/^0+(?=\d)/, "") || "0") * sign;
    const scale = fraction.length - exponent;
    return scale >= 0
      ? new Rational(digits, pow10(scale))
      : new Rational(digits * pow10(-scale));
  }

  add(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }

  subtract(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }

  multiply(other: Rational): Rational {
    return new Rational(this.numerator * other.numerator, this.denominator * other.denominator);
  }

  divide(other: Rational): Rational {
    if (other.numerator === 0n) throw new RangeError("Division by zero");
    return new Rational(this.numerator * other.denominator, this.denominator * other.numerator);
  }

  negate(): Rational {
    return new Rational(-this.numerator, this.denominator);
  }

  abs(): Rational {
    return new Rational(this.numerator < 0n ? -this.numerator : this.numerator, this.denominator);
  }

  pow(exponent: number): Rational {
    if (!Number.isSafeInteger(exponent)) throw new RangeError("Exponent must be an integer");
    if (Math.abs(exponent) > 10000) throw new RangeError("Exponent is out of range");
    if (exponent === 0) return new Rational(1n);
    if (exponent < 0) {
      if (this.numerator === 0n) throw new RangeError("Division by zero");
      return new Rational(this.denominator ** BigInt(-exponent), this.numerator ** BigInt(-exponent));
    }
    return new Rational(this.numerator ** BigInt(exponent), this.denominator ** BigInt(exponent));
  }

  equals(other: Rational): boolean {
    return this.numerator === other.numerator && this.denominator === other.denominator;
  }

  toNumber(): number {
    return Number(this.numerator) / Number(this.denominator);
  }

  toFractionString(): string {
    return this.denominator === 1n
      ? this.numerator.toString()
      : `${this.numerator}/${this.denominator}`;
  }

  /** Exact finite decimal representation; throws if the denominator has other prime factors. */
  toFiniteDecimalString(): string {
    let remaining = this.denominator;
    let twos = 0;
    let fives = 0;
    while (remaining % 2n === 0n) { remaining /= 2n; twos++; }
    while (remaining % 5n === 0n) { remaining /= 5n; fives++; }
    if (remaining !== 1n) throw new RangeError("Rational has no finite decimal representation");
    const scale = Math.max(twos, fives);
    const scaled = this.numerator * (2n ** BigInt(scale - twos)) * (5n ** BigInt(scale - fives));
    if (scale === 0) return scaled.toString();
    const negative = scaled < 0n;
    const digits = (negative ? -scaled : scaled).toString().padStart(scale + 1, "0");
    const whole = digits.slice(0, -scale);
    const fraction = digits.slice(-scale).replace(/0+$/, "");
    return `${negative ? "-" : ""}${whole}${fraction ? "." + fraction : ""}`;
  }
}
