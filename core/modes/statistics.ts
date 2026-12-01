export type SummaryStatistics = {
  count: number; sum: number; sumSquares: number; mean: number;
  populationStdDev: number; sampleStdDev: number; minimum: number; maximum: number;
  median: number; firstQuartile: number; thirdQuartile: number;
};

function requireData(values: number[]): void {
  if (!Array.isArray(values) || values.length === 0 || values.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
}

function quantile(sorted: number[], probability: number): number {
  const position = (sorted.length - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower];
  const weight = position - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

export function summarizeStatistics(values: number[]): SummaryStatistics {
  requireData(values);
  const sorted = values.slice().sort((a, b) => a - b);
  const sum = values.reduce((total, value) => total + value, 0);
  const sumSquares = values.reduce((total, value) => total + value * value, 0);
  const mean = sum / values.length;
  const squaredDeviation = values.reduce((total, value) => total + (value - mean) ** 2, 0);
  return {
    count: values.length, sum, sumSquares, mean,
    populationStdDev: Math.sqrt(squaredDeviation / values.length),
    sampleStdDev: values.length > 1 ? Math.sqrt(squaredDeviation / (values.length - 1)) : 0,
    minimum: sorted[0], maximum: sorted[sorted.length - 1],
    median: quantile(sorted, 0.5),
    firstQuartile: quantile(sorted, 0.25),
    thirdQuartile: quantile(sorted, 0.75),
  };
}

export type LinearRegression = { slope: number; intercept: number; correlation: number; determination: number };

export function linearRegression(xValues: number[], yValues: number[]): LinearRegression {
  if (xValues.length !== yValues.length || xValues.length < 2 ||
    xValues.some(value => !Number.isFinite(value)) || yValues.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
  const n = xValues.length;
  const meanX = xValues.reduce((a, b) => a + b, 0) / n;
  const meanY = yValues.reduce((a, b) => a + b, 0) / n;
  const covariance = xValues.reduce((sum, x, i) => sum + (x - meanX) * (yValues[i] - meanY), 0);
  const varianceX = xValues.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
  const varianceY = yValues.reduce((sum, y) => sum + (y - meanY) ** 2, 0);
  if (varianceX === 0) throw new RangeError("Math ERROR");
  const slope = covariance / varianceX;
  const intercept = meanY - slope * meanX;
  const correlation = varianceY === 0 ? 0 : covariance / Math.sqrt(varianceX * varianceY);
  return { slope, intercept, correlation, determination: correlation ** 2 };
}
