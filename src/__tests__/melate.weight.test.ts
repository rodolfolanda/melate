import { describe, it, expect } from 'vitest';
import {
  calculateWeight,
  isValidWeight,
  analyzeWeights,
  calculateWeightRange,
  getWeightAnalysis,
  calculateCoverage,
  getDefaultWeightRange,
  DEFAULT_WEIGHT_CONFIGS,
  WeightRange,
} from '../core/melate.weight.js';

describe('melate.weight', () => {
  describe('calculateWeight', () => {
    it('should calculate the sum of all numbers in a draw', () => {
      expect(calculateWeight([1, 2, 3, 4, 5, 6])).toBe(21);
      expect(calculateWeight([10, 20, 30, 40, 45, 49])).toBe(194);
      expect(calculateWeight([1, 2, 3, 4, 5, 6, 7])).toBe(28);
    });

    it('should return 0 for empty array', () => {
      expect(calculateWeight([])).toBe(0);
    });

    it('should handle single number', () => {
      expect(calculateWeight([42])).toBe(42);
    });
  });

  describe('isValidWeight', () => {
    const range: WeightRange = { min: 100, max: 200, average: 150, percentage: 33 };

    it('should return true for weight within range', () => {
      expect(isValidWeight([15, 20, 25, 30, 35, 40], range)).toBe(true); // weight = 165
      expect(isValidWeight([10, 15, 20, 25, 30, 35], range)).toBe(true); // weight = 135
    });

    it('should return true for weight at boundaries', () => {
      expect(isValidWeight([10, 15, 20, 25, 28, 2], range)).toBe(true); // weight = 100 (min)
      expect(isValidWeight([30, 32, 34, 36, 38, 30], range)).toBe(true); // weight = 200 (max)
    });

    it('should return false for weight below range', () => {
      expect(isValidWeight([1, 2, 3, 4, 5, 6], range)).toBe(false); // weight = 21
    });

    it('should return false for weight above range', () => {
      expect(isValidWeight([44, 45, 46, 47, 48, 49], range)).toBe(false); // weight = 279
    });
  });

  describe('analyzeWeights', () => {
    it('should calculate average, min, and max weights', () => {
      const draws = [
        [1, 2, 3, 4, 5, 6],   // weight = 21
        [10, 20, 30, 40, 45, 49], // weight = 194
        [5, 10, 15, 20, 25, 30],  // weight = 105
      ];

      const result = analyzeWeights(draws);

      expect(result.min).toBe(21);
      expect(result.max).toBe(194);
      expect(result.average).toBeCloseTo(106.67, 1);
      expect(result.total).toBe(3);
    });

    it('should handle empty draws array', () => {
      const result = analyzeWeights([]);

      expect(result.min).toBe(0);
      expect(result.max).toBe(0);
      expect(result.average).toBe(0);
      expect(result.total).toBe(0);
    });

    it('should handle single draw', () => {
      const result = analyzeWeights([[10, 20, 30, 40, 50, 60]]);

      expect(result.min).toBe(210);
      expect(result.max).toBe(210);
      expect(result.average).toBe(210);
      expect(result.total).toBe(1);
    });
  });

  describe('calculateWeightRange', () => {
    it('should calculate range for 40% deviation', () => {
      const range = calculateWeightRange(150, 40);

      expect(range.min).toBe(90);   // 150 - 60
      expect(range.max).toBe(210);  // 150 + 60
      expect(range.average).toBe(150);
      expect(range.percentage).toBe(40);
    });

    it('should calculate range for 30% deviation', () => {
      const range = calculateWeightRange(178, 30);

      expect(range.min).toBe(125);  // 178 - 53.4 ≈ 125
      expect(range.max).toBe(231);  // 178 + 53.4 ≈ 231
      expect(range.average).toBe(178);
      expect(range.percentage).toBe(30);
    });

    it('should handle 0% deviation', () => {
      const range = calculateWeightRange(150, 0);

      expect(range.min).toBe(150);
      expect(range.max).toBe(150);
    });

    it('should handle 100% deviation', () => {
      const range = calculateWeightRange(150, 100);

      expect(range.min).toBe(0);
      expect(range.max).toBe(300);
    });
  });

  describe('getWeightAnalysis', () => {
    it('should return complete weight analysis', () => {
      const draws = [
        [10, 20, 30, 40, 45, 49],  // weight = 194
        [5, 10, 15, 20, 25, 30],   // weight = 105
        [15, 25, 30, 35, 40, 45],  // weight = 190
      ];

      const analysis = getWeightAnalysis(draws, 40);

      expect(analysis.historicalMin).toBe(105);
      expect(analysis.historicalMax).toBe(194);
      expect(analysis.totalDraws).toBe(3);
      expect(analysis.range.percentage).toBe(40);
      // Average ≈ 163, so range should be ~98 to ~228
      expect(analysis.range.min).toBeGreaterThan(90);
      expect(analysis.range.max).toBeLessThan(240);
    });
  });

  describe('calculateCoverage', () => {
    it('should calculate percentage of draws within range', () => {
      const draws = [
        [1, 2, 3, 4, 5, 6],        // weight = 21 (outside)
        [10, 20, 30, 40, 45, 49],  // weight = 194 (inside)
        [5, 10, 15, 20, 25, 30],   // weight = 105 (inside)
        [44, 45, 46, 47, 48, 49],  // weight = 279 (outside)
      ];

      const range: WeightRange = { min: 100, max: 200, average: 150, percentage: 33 };
      const coverage = calculateCoverage(draws, range);

      expect(coverage.count).toBe(2);
      expect(coverage.percentage).toBe(50);
    });

    it('should handle empty draws', () => {
      const range: WeightRange = { min: 100, max: 200, average: 150, percentage: 33 };
      const coverage = calculateCoverage([], range);

      expect(coverage.count).toBe(0);
      expect(coverage.percentage).toBe(0);
    });

    it('should return 100% when all draws are within range', () => {
      const draws = [
        [20, 25, 30, 35, 40, 45],  // weight = 195
        [15, 20, 25, 30, 35, 40],  // weight = 165
      ];

      const range: WeightRange = { min: 100, max: 200, average: 150, percentage: 33 };
      const coverage = calculateCoverage(draws, range);

      expect(coverage.count).toBe(2);
      expect(coverage.percentage).toBe(100);
    });
  });

  describe('DEFAULT_WEIGHT_CONFIGS', () => {
    it('should have config for 6/49', () => {
      expect(DEFAULT_WEIGHT_CONFIGS['6/49']).toBeDefined();
      expect(DEFAULT_WEIGHT_CONFIGS['6/49'].average).toBe(152);
      expect(DEFAULT_WEIGHT_CONFIGS['6/49'].percentage).toBe(40);
    });

    it('should have config for BC 49', () => {
      expect(DEFAULT_WEIGHT_CONFIGS['BC 49']).toBeDefined();
      expect(DEFAULT_WEIGHT_CONFIGS['BC 49'].average).toBe(150);
      expect(DEFAULT_WEIGHT_CONFIGS['BC 49'].percentage).toBe(40);
    });

    it('should have config for Lotto Max', () => {
      expect(DEFAULT_WEIGHT_CONFIGS['Lotto Max']).toBeDefined();
      expect(DEFAULT_WEIGHT_CONFIGS['Lotto Max'].average).toBe(178);
      expect(DEFAULT_WEIGHT_CONFIGS['Lotto Max'].percentage).toBe(40);
    });
  });

  describe('getDefaultWeightRange', () => {
    it('should return weight range for known game type', () => {
      const range = getDefaultWeightRange('6/49');

      expect(range).not.toBeNull();
      if (range === null) throw new Error('Expected range to be non-null');
      expect(range.average).toBe(152);
      expect(range.min).toBe(91);  // 152 - 60.8 ≈ 91
      expect(range.max).toBe(213); // 152 + 60.8 ≈ 213
    });

    it('should allow custom percentage override', () => {
      const range = getDefaultWeightRange('6/49', 30);

      expect(range).not.toBeNull();
      if (range === null) throw new Error('Expected range to be non-null');
      expect(range.percentage).toBe(30);
      expect(range.min).toBe(106); // 152 - 45.6 ≈ 106
      expect(range.max).toBe(198); // 152 + 45.6 ≈ 198
    });

    it('should return null for unknown game type', () => {
      const range = getDefaultWeightRange('Unknown Game');

      expect(range).toBeNull();
    });
  });
});
