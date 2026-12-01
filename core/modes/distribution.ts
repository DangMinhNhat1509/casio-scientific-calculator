function validateProbability(p: number): void {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError("Math ERROR");
}
function validateCount(n: number, x: number): void {
  if (!Number.isInteger(n) || !Number.isInteger(x) || n < 0 || n > 10000) throw new RangeError("Math ERROR");
}
function factorial(n: number): number {
  let value = 1;
  for (let i = 2; i <= n; i++) value *= i;
  return value;
}
function combination(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const r = Math.min(k, n - k);
  let result = 1;
  for (let i = 1; i <= r; i++) result = result * (n - r + i) / i;
  return result;
}
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const value = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * value);
  const polynomial = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t -
    0.284496736) * t + 0.254829592) * t;
  return sign * (1 - polynomial * Math.exp(-value * value));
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
  const scale = standardDeviation * Math.sqrt(2);
  return 0.5 * (erf((upper - mean) / scale) - erf((lower - mean) / scale));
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
  return combination(n, x) * probability ** x * (1 - probability) ** (n - x);
}
export function binomialCdf(n: number, probability: number, x: number): number {
  validateCount(n, x); validateProbability(probability);
  let total = 0;
  for (let k = 0; k <= Math.min(n, x); k++) total += binomialPmf(n, probability, k);
  return total;
}
export function poissonPmf(lambda: number, x: number): number {
  if (!Number.isFinite(lambda) || lambda < 0 || !Number.isInteger(x) || x < 0 || x > 170) throw new RangeError("Math ERROR");
  return Math.exp(-lambda) * lambda ** x / factorial(x);
}
export function poissonCdf(lambda: number, x: number): number {
  if (!Number.isInteger(x) || x < 0) throw new RangeError("Math ERROR");
  if (lambda === 0) return 1;
  let total = 0;
  for (let k = 0; k <= x; k++) total += poissonPmf(lambda, k);
  return total;
}
