/**
 * Weight Filter Module
 * 
 * Filters lottery draws based on their "weight" (sum of all numbers).
 * Uses historical data to determine valid weight ranges based on
 * average weight ± a configurable percentage.
 */

export interface WeightConfig {
  /** The percentage deviation from average (e.g., 40 means ±40%) */
  percentage: number;
  /** Pre-calculated average weight (optional - will be calculated from data if not provided) */
  averageWeight?: number;
}

export interface WeightRange {
  min: number;
  max: number;
  average: number;
  percentage: number;
}

export interface WeightAnalysis {
  range: WeightRange;
  historicalMin: number;
  historicalMax: number;
  totalDraws: number;
}

/**
 * Calculate the weight (sum) of a draw
 */
export function calculateWeight(numbers: number[]): number {
  return numbers.reduce((sum, n) => sum + n, 0);
}

/**
 * Check if a draw's weight is within the valid range
 */
export function isValidWeight(numbers: number[], range: WeightRange): boolean {
  const weight = calculateWeight(numbers);
  return weight >= range.min && weight <= range.max;
}

/**
 * Calculate weight statistics from historical draw data
 */
export function analyzeWeights(draws: number[][]): { average: number; min: number; max: number; total: number } {
  if (draws.length === 0) {
    return { average: 0, min: 0, max: 0, total: 0 };
  }

  let total = 0;
  let min = Infinity;
  let max = -Infinity;

  for (const draw of draws) {
    const weight = calculateWeight(draw);
    total += weight;
    if (weight < min) min = weight;
    if (weight > max) max = weight;
  }

  return {
    average: total / draws.length,
    min: min === Infinity ? 0 : min,
    max: max === -Infinity ? 0 : max,
    total: draws.length,
  };
}

/**
 * Calculate the valid weight range based on average ± percentage
 */
export function calculateWeightRange(averageWeight: number, percentage: number): WeightRange {
  const deviation = averageWeight * (percentage / 100);
  return {
    min: Math.round(averageWeight - deviation),
    max: Math.round(averageWeight + deviation),
    average: Math.round(averageWeight),
    percentage,
  };
}

/**
 * Get complete weight analysis for a set of historical draws
 */
export function getWeightAnalysis(draws: number[][], percentage: number): WeightAnalysis {
  const stats = analyzeWeights(draws);
  const range = calculateWeightRange(stats.average, percentage);

  return {
    range,
    historicalMin: stats.min,
    historicalMax: stats.max,
    totalDraws: stats.total,
  };
}

/**
 * Calculate how many historical draws fall within a given weight range
 */
export function calculateCoverage(draws: number[][], range: WeightRange): { count: number; percentage: number } {
  if (draws.length === 0) {
    return { count: 0, percentage: 0 };
  }

  let count = 0;
  for (const draw of draws) {
    if (isValidWeight(draw, range)) {
      count++;
    }
  }

  return {
    count,
    percentage: (count / draws.length) * 100,
  };
}

/**
 * Default weight configurations for each lottery type
 * Based on historical analysis:
 * - 6/49: avg ~152
 * - BC49: avg ~150  
 * - Lotto Max (post-2019): avg ~178
 */
export const DEFAULT_WEIGHT_CONFIGS: Record<string, { average: number; percentage: number }> = {
  '6/49': { average: 152, percentage: 40 },
  'BC 49': { average: 150, percentage: 40 },
  'Lotto Max': { average: 178, percentage: 40 },
};

/**
 * Get the default weight range for a specific game type
 */
export function getDefaultWeightRange(gameType: string, percentage?: number): WeightRange | null {
  const config = DEFAULT_WEIGHT_CONFIGS[gameType];
  if (!config) {
    return null;
  }
  return calculateWeightRange(config.average, percentage ?? config.percentage);
}
