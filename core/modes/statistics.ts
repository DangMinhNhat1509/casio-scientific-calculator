export type SummaryStatistics = {
  count: number; sum: number; sumSquares: number; mean: number;
  populationStdDev: number; sampleStdDev: number; minimum: number; maximum: number;
  median: number; firstQuartile: number; thirdQuartile: number;
};

function validateData(values: number[], frequencies?: number[]): number[] {
  if (!Array.isArray(values) || values.length === 0 || values.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
  const weights = frequencies ?? values.map(() => 1);
  if (weights.length !== values.length || weights.some(value => !Number.isSafeInteger(value) || value < 0)) {
    throw new RangeError("Data ERROR");
  }
  if (weights.reduce((sum, value) => sum + value, 0) < 1) throw new RangeError("Data ERROR");
  return weights;
}

function weightedOrderValue(sorted: { value: number; frequency: number }[], index: number): number {
  let cumulative = 0;
  for (const item of sorted) {
    cumulative += item.frequency;
    if (index < cumulative) return item.value;
  }
  return sorted[sorted.length - 1].value;
}

function weightedQuantile(sorted: { value: number; frequency: number }[], count: number, probability: number): number {
  const position = (count - 1) * probability;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  const lowValue = weightedOrderValue(sorted, lower);
  if (lower === upper) return lowValue;
  const highValue = weightedOrderValue(sorted, upper);
  return lowValue * (1 - (position - lower)) + highValue * (position - lower);
}

export function summarizeStatistics(values: number[], frequencies?: number[]): SummaryStatistics {
  const weights = validateData(values, frequencies);
  const count = weights.reduce((sum, value) => sum + value, 0);
  const sum = values.reduce((total, value, index) => total + value * weights[index], 0);
  const sumSquares = values.reduce((total, value, index) => total + value * value * weights[index], 0);
  const mean = sum / count;
  const squaredDeviation = values.reduce((total, value, index) => total + (value - mean) ** 2 * weights[index], 0);
  const sorted = values.map((value, index) => ({ value, frequency: weights[index] }))
    .filter(item => item.frequency > 0).sort((a, b) => a.value - b.value);
  return {
    count, sum, sumSquares, mean,
    populationStdDev: Math.sqrt(squaredDeviation / count),
    sampleStdDev: count > 1 ? Math.sqrt(squaredDeviation / (count - 1)) : 0,
    minimum: sorted[0].value, maximum: sorted[sorted.length - 1].value,
    median: weightedQuantile(sorted, count, 0.5),
    firstQuartile: weightedQuantile(sorted, count, 0.25),
    thirdQuartile: weightedQuantile(sorted, count, 0.75),
  };
}

export type LinearRegression = { slope: number; intercept: number; correlation: number; determination: number };

export function linearRegression(xValues: number[], yValues: number[], frequencies?: number[]): LinearRegression {
  if (xValues.length !== yValues.length || xValues.length < 2 ||
    xValues.some(value => !Number.isFinite(value)) || yValues.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
  const weights = validateData(xValues, frequencies);
  validateData(yValues, weights);
  const n = weights.reduce((sum, value) => sum + value, 0);
  if (n < 2) throw new RangeError("Data ERROR");
  const meanX = xValues.reduce((sum, value, index) => sum + value * weights[index], 0) / n;
  const meanY = yValues.reduce((sum, value, index) => sum + value * weights[index], 0) / n;
  const covariance = xValues.reduce((sum, x, index) => sum + weights[index] * (x - meanX) * (yValues[index] - meanY), 0);
  const varianceX = xValues.reduce((sum, x, index) => sum + weights[index] * (x - meanX) ** 2, 0);
  const varianceY = yValues.reduce((sum, y, index) => sum + weights[index] * (y - meanY) ** 2, 0);
  if (varianceX === 0) throw new RangeError("Math ERROR");
  const slope = covariance / varianceX;
  const intercept = meanY - slope * meanX;
  const correlation = varianceY === 0 ? 0 : covariance / Math.sqrt(varianceX * varianceY);
  return { slope, intercept, correlation, determination: correlation ** 2 };
}
