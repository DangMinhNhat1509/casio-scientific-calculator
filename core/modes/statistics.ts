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

export type RegressionModel =
  | "linear" | "quadratic" | "logarithmic"
  | "exponential-e" | "exponential-ab" | "power" | "inverse";
export type RegressionResult = {
  model: RegressionModel;
  coefficients: number[];
  correlation?: number;
  determination: number;
};

function solveThreeByThree(matrix: number[][], values: number[]): number[] {
  const size = 3;
  const rows = matrix.map((row, index) => [...row, values[index]]);
  const scale = Math.max(1, ...matrix.flat().map(Math.abs));
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    }
    if (Math.abs(rows[pivot][column]) <= 1e-12 * scale) throw new RangeError("Math ERROR");
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    const divisor = rows[column][column];
    for (let col = column; col <= size; col++) rows[column][col] /= divisor;
    for (let row = 0; row < size; row++) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let col = column; col <= size; col++) rows[row][col] -= factor * rows[column][col];
    }
  }
  return rows.map(row => row[size]);
}

function quadraticRegression(x: number[], y: number[], weights: number[]): RegressionResult {
  if (x.length < 3 || y.length !== x.length) throw new RangeError("Data ERROR");
  const count = weights.reduce((sum, value) => sum + value, 0);
  if (count < 3) throw new RangeError("Data ERROR");
  const sums = Array.from({ length: 5 }, (_, power) =>
    x.reduce((sum, value, index) => sum + weights[index] * value ** power, 0));
  const sumY = y.reduce((sum, value, index) => sum + weights[index] * value, 0);
  const sumXY = x.reduce((sum, value, index) => sum + weights[index] * value * y[index], 0);
  const sumX2Y = x.reduce((sum, value, index) => sum + weights[index] * value * value * y[index], 0);
  const coefficients = solveThreeByThree(
    [[sums[0], sums[1], sums[2]], [sums[1], sums[2], sums[3]], [sums[2], sums[3], sums[4]]],
    [sumY, sumXY, sumX2Y],
  );
  const [a, b, c] = coefficients;
  const meanY = sumY / count;
  const sse = y.reduce((sum, value, index) => sum + weights[index] * (value - (a + b * x[index] + c * x[index] * x[index])) ** 2, 0);
  const sst = y.reduce((sum, value, index) => sum + weights[index] * (value - meanY) ** 2, 0);
  const determination = sst === 0 ? (sse <= 1e-12 ? 1 : 0) : 1 - sse / sst;
  if (![a, b, c, determination].every(Number.isFinite)) throw new RangeError("Math ERROR");
  return { model: "quadratic", coefficients, determination: Math.max(0, Math.min(1, determination)) };
}

export function calculateRegression(
  model: RegressionModel,
  xValues: number[],
  yValues: number[],
  frequencies?: number[],
): RegressionResult {
  if (xValues.length !== yValues.length || xValues.length < 2 ||
    xValues.some(value => !Number.isFinite(value)) || yValues.some(value => !Number.isFinite(value))) {
    throw new RangeError("Data ERROR");
  }
  const weights = validateData(xValues, frequencies);
  validateData(yValues, weights);
  if (model === "quadratic") return quadraticRegression(xValues, yValues, weights);

  let transformedX = xValues;
  let transformedY = yValues;
  if (model === "logarithmic") {
    if (xValues.some(value => value <= 0)) throw new RangeError("Math ERROR");
    transformedX = xValues.map(Math.log);
  } else if (model === "exponential-e" || model === "exponential-ab") {
    if (yValues.some(value => value <= 0)) throw new RangeError("Math ERROR");
    transformedY = yValues.map(Math.log);
  } else if (model === "power") {
    if (xValues.some(value => value <= 0) || yValues.some(value => value <= 0)) throw new RangeError("Math ERROR");
    transformedX = xValues.map(Math.log);
    transformedY = yValues.map(Math.log);
  } else if (model === "inverse") {
    if (xValues.some(value => value === 0)) throw new RangeError("Math ERROR");
    transformedX = xValues.map(value => 1 / value);
  }

  const fitted = linearRegression(transformedX, transformedY, weights);
  let coefficients: number[];
  if (model === "linear" || model === "logarithmic" || model === "inverse") {
    coefficients = [fitted.intercept, fitted.slope];
  } else if (model === "exponential-e") {
    coefficients = [Math.exp(fitted.intercept), fitted.slope];
  } else if (model === "exponential-ab") {
    coefficients = [Math.exp(fitted.intercept), Math.exp(fitted.slope)];
  } else {
    coefficients = [Math.exp(fitted.intercept), fitted.slope];
  }
  if (coefficients.some(value => !Number.isFinite(value))) throw new RangeError("Math ERROR");
  return { model, coefficients, correlation: fitted.correlation, determination: fitted.determination };
}

export function predictRegressionY(regression: RegressionResult, x: number): number {
  if (!Number.isFinite(x)) throw new RangeError("Data ERROR");
  const [a, b, c] = regression.coefficients;
  let result: number;
  switch (regression.model) {
    case "linear": result = a + b * x; break;
    case "quadratic": result = a + b * x + c * x * x; break;
    case "logarithmic":
      if (x <= 0) throw new RangeError("Math ERROR");
      result = a + b * Math.log(x); break;
    case "exponential-e": result = a * Math.exp(b * x); break;
    case "exponential-ab": result = a * Math.pow(b, x); break;
    case "power":
      if (x <= 0) throw new RangeError("Math ERROR");
      result = a * Math.pow(x, b); break;
    case "inverse":
      if (x === 0) throw new RangeError("Math ERROR");
      result = a + b / x; break;
  }
  if (!Number.isFinite(result)) throw new RangeError("Math ERROR");
  return result;
}

export function predictRegressionX(regression: RegressionResult, y: number): number[] {
  if (!Number.isFinite(y)) throw new RangeError("Data ERROR");
  const [a, b, c] = regression.coefficients;
  let roots: number[];
  switch (regression.model) {
    case "linear":
      if (b === 0) throw new RangeError("Math ERROR");
      roots = [(y - a) / b]; break;
    case "quadratic": {
      if (c === 0) {
        if (b === 0) throw new RangeError("Math ERROR");
        roots = [(y - a) / b]; break;
      }
      const discriminant = b * b - 4 * c * (a - y);
      if (discriminant < 0) throw new RangeError("Math ERROR");
      const root = Math.sqrt(discriminant);
      const first = (-b + root) / (2 * c);
      const second = (-b - root) / (2 * c);
      roots = Math.abs(first - second) < 1e-12 ? [first] : [first, second].sort((left, right) => left - right);
      break;
    }
    case "logarithmic":
      if (b === 0) throw new RangeError("Math ERROR");
      roots = [Math.exp((y - a) / b)]; break;
    case "exponential-e":
      if (a <= 0 || b === 0 || y <= 0) throw new RangeError("Math ERROR");
      roots = [Math.log(y / a) / b]; break;
    case "exponential-ab":
      if (a <= 0 || b <= 0 || b === 1 || y <= 0) throw new RangeError("Math ERROR");
      roots = [Math.log(y / a) / Math.log(b)]; break;
    case "power":
      if (a === 0 || b === 0 || y / a <= 0) throw new RangeError("Math ERROR");
      roots = [Math.pow(y / a, 1 / b)]; break;
    case "inverse":
      if (y === a) throw new RangeError("Math ERROR");
      roots = [b / (y - a)]; break;
  }
  if (roots.some(value => !Number.isFinite(value))) throw new RangeError("Math ERROR");
  return roots;
}
