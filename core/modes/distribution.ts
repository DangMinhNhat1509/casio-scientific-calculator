function validateProbability(p: number): void {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError("Math ERROR");
}
function validateCount(n: number, x: number): void {
  if (!Number.isInteger(n) || !Number.isInteger(x) || n < 0 || n > 10000) throw new RangeError("Math ERROR");
}
const logFactorials = [0];
function logFactorial(n: number): number {
  for (let i = logFactorials.length; i <= n; i++) logFactorials.push(logFactorials[i - 1] + Math.log(i));
  return logFactorials[n];
}
function logCombination(n: number, k: number): number {
  if (k < 0 || k > n) return Number.NEGATIVE_INFINITY;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}
function logSumExp(values: number[]): number {
  if (!values.length) return Number.NEGATIVE_INFINITY;
  const max = Math.max(...values);
  if (max === Number.NEGATIVE_INFINITY) return max;
  return max + Math.log(values.reduce((sum, value) => sum + Math.exp(value - max), 0));
}
function logBinomialPmf(n: number, probability: number, x: number): number {
  if (probability === 0) return x === 0 ? 0 : Number.NEGATIVE_INFINITY;
  if (probability === 1) return x === n ? 0 : Number.NEGATIVE_INFINITY;
  return logCombination(n, x) + x * Math.log(probability) + (n - x) * Math.log1p(-probability);
}
function validatePoisson(lambda: number, x: number): void {
  if (!Number.isFinite(lambda) || lambda < 0 || lambda > 1_000_000 ||
    !Number.isInteger(x) || x < 0 || x > 10000) throw new RangeError("Math ERROR");
}
function logPoissonPmf(lambda: number, x: number): number {
  if (lambda === 0) return x === 0 ? 0 : Number.NEGATIVE_INFINITY;
  return -lambda + x * Math.log(lambda) - logFactorial(x);
}
const LOG_SQRT_PI = 0.5 * Math.log(Math.PI);

function regularizedGammaQHalf(value: number): number {
  if (value <= 0) return 1;
  if (value === Number.POSITIVE_INFINITY) return 0;
  const a = 0.5;
  const logScale = -value + a * Math.log(value) - LOG_SQRT_PI;
  if (value < a + 1) {
    let ap = a;
    let term = 1 / a;
    let sum = term;
    for (let iteration = 1; iteration <= 10000; iteration++) {
      ap += 1;
      term *= value / ap;
      sum += term;
      if (Math.abs(term) <= Math.abs(sum) * 1e-15) break;
    }
    const p = sum * Math.exp(logScale);
    return Math.max(0, Math.min(1, 1 - p));
  }

  const tiny = 1e-300;
  let b = value + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let fraction = d;
  for (let iteration = 1; iteration <= 10000; iteration++) {
    const coefficient = -iteration * (iteration - a);
    b += 2;
    d = coefficient * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + coefficient / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = d * c;
    fraction *= delta;
    if (Math.abs(delta - 1) <= 1e-15) break;
  }
  return Math.max(0, Math.min(1, Math.exp(logScale) * fraction));
}

function normalSurvival(z: number): number {
  if (z === Number.POSITIVE_INFINITY) return 0;
  if (z === Number.NEGATIVE_INFINITY) return 1;
  return 0.5 * regularizedGammaQHalf((z * z) / 2);
}

export function normalPdf(x: number, mean = 0, standardDeviation = 1): number {
  if (!Number.isFinite(x) || !Number.isFinite(mean) || !Number.isFinite(standardDeviation) || standardDeviation <= 0) {
    throw new RangeError("Math ERROR");
  }
  const z = (x - mean) / standardDeviation;
  return Math.exp(-0.5 * z * z) / (standardDeviation * Math.sqrt(2 * Math.PI));
}
export function normalCdf(lower: number, upper: number, mean = 0, standardDeviation = 1): number {
  if (lower > upper || standardDeviation <= 0 || ![lower, upper, mean, standardDeviation].every(Number.isFinite)) {
    throw new RangeError("Math ERROR");
  }
  const lowerZ = (lower - mean) / standardDeviation;
  const upperZ = (upper - mean) / standardDeviation;
  let probability: number;
  if (lowerZ >= 0) {
    probability = normalSurvival(lowerZ) - normalSurvival(upperZ);
  } else if (upperZ <= 0) {
    probability = normalSurvival(-upperZ) - normalSurvival(-lowerZ);
  } else {
    probability = 1 - normalSurvival(-lowerZ) - normalSurvival(upperZ);
  }
  return Math.max(0, Math.min(1, probability));
}
export function inverseNormal(probability: number, mean = 0, standardDeviation = 1): number {
  validateProbability(probability);
  if (probability === 0 || probability === 1 || !Number.isFinite(mean) || !Number.isFinite(standardDeviation) || standardDeviation <= 0) {
    throw new RangeError("Math ERROR");
  }
  const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
  const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
  const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
  const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  const low = 0.02425, high = 1 - low;
  let z: number;
  if (probability < low) {
    const q = Math.sqrt(-2 * Math.log(probability));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (probability <= high) {
    const q = probability - 0.5, r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - probability));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return mean + standardDeviation * z;
}
export function binomialPmf(n: number, probability: number, x: number): number {
  validateCount(n, x); validateProbability(probability);
  if (x < 0 || x > n) return 0;
  return Math.exp(logBinomialPmf(n, probability, x));
}
export function binomialCdf(n: number, probability: number, x: number): number {
  validateCount(n, x); validateProbability(probability);
  if (x < 0) return 0;
  if (x >= n) return 1;
  return Math.exp(logSumExp(Array.from({ length: x + 1 }, (_, k) => logBinomialPmf(n, probability, k))));
}
export function poissonPmf(lambda: number, x: number): number {
  validatePoisson(lambda, x);
  return Math.exp(logPoissonPmf(lambda, x));
}
export function poissonCdf(lambda: number, x: number): number {
  validatePoisson(lambda, x);
  return Math.exp(logSumExp(Array.from({ length: x + 1 }, (_, k) => logPoissonPmf(lambda, k))));
}
