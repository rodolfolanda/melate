import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateRandomNumbers, games, get649CsvData, getLottoMaxCsvData, getBC49CsvData, calculateWeight, getDefaultWeightRange } from '../core/melate.numbers.browser';

describe('melate.numbers.browser', () => {
  describe('generateRandomNumbers', () => {
    it('should generate numbers with no exclusions (threshold > 0)', () => {
      const config = { min: 1, max: 49, count: 6 };
      const existingSets: number[][] = [[1, 2, 3, 4, 5, 6]];
      const exclude: number[] = [];
      const threshold = 2;

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(6);
      expect(result.every(num => num >= 1 && num <= 49)).toBe(true);
      expect(new Set(result).size).toBe(6); // All unique
      expect(result).toEqual([...result].sort((a, b) => a - b)); // Sorted
    });

    it('should generate numbers with empty exclusion list', () => {
      const config = { min: 1, max: 49, count: 6 };
      const existingSets: number[][] = [];
      const exclude: number[] = [];
      const threshold = 0;

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(6);
      expect(result.every(num => num >= 1 && num <= 49)).toBe(true);
    });

    it('should exclude specified numbers', () => {
      const config = { min: 1, max: 10, count: 5 };
      const existingSets: number[][] = [];
      const exclude = [1, 2, 3, 4, 5];
      const threshold = 0;

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(5);
      // Should only contain numbers 6-10
      expect(result.every(num => num >= 6 && num <= 10)).toBe(true);
      expect(result.every(num => !exclude.includes(num))).toBe(true);
    });

    it('should generate unique sets with threshold', () => {
      const config = { min: 1, max: 49, count: 6 };
      const existingSets: number[][] = [
        [1, 2, 3, 4, 5, 6],
        [7, 8, 9, 10, 11, 12],
      ];
      const exclude: number[] = [];
      const threshold = 3; // Allow up to 3 matching numbers

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(6);
      
      // Check that result doesn't match any existing set too closely
      existingSets.forEach(existingSet => {
        const matches = result.filter(num => existingSet.includes(num));
        expect(matches.length).toBeLessThan(6 - threshold);
      });
    });

    it('should handle small number ranges', () => {
      const config = { min: 1, max: 7, count: 6 };
      const existingSets: number[][] = [];
      const exclude: number[] = [];
      const threshold = 2;

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(6);
      expect(result.every(num => num >= 1 && num <= 7)).toBe(true);
    });

    it('should throw error when impossible to generate valid numbers', () => {
      const config = { min: 1, max: 10, count: 6 };
      const existingSets: number[][] = [];
      // Exclude too many numbers, making it impossible
      const exclude = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const threshold = 0;

      expect(() => {
        generateRandomNumbers(config, existingSets, exclude, threshold);
      }).toThrow('Unable to generate valid numbers');
    });

    it('should work with Lotto Max config (7 numbers from 1-50)', () => {
      const config = { min: 1, max: 50, count: 7 };
      const existingSets: number[][] = [[1, 2, 3, 4, 5, 6, 7]];
      const exclude = [1, 2, 3];
      const threshold = 2;

      const result = generateRandomNumbers(config, existingSets, exclude, threshold);

      expect(result).toHaveLength(7);
      expect(result.every(num => num >= 1 && num <= 50)).toBe(true);
      expect(result.every(num => !exclude.includes(num))).toBe(true);
    });

    it('should filter by weight range when options provided', () => {
      const config = { min: 1, max: 49, count: 6 };
      const weightRange = { min: 100, max: 200, average: 150, percentage: 33 };

      // Run multiple times to ensure weight filtering works
      for (let i = 0; i < 10; i++) {
        const result = generateRandomNumbers(config, [], [], 0, { weightRange });
        const weight = calculateWeight(result);
        
        expect(weight).toBeGreaterThanOrEqual(100);
        expect(weight).toBeLessThanOrEqual(200);
      }
    });

    it('should respect maxAttempts option and warn when exceeded', () => {
      const config = { min: 1, max: 10, count: 6 };
      // Use very restrictive weight range that's impossible
      const weightRange = { min: 1, max: 5, average: 3, percentage: 10 };

      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      const result = generateRandomNumbers(config, [], [], 0, { 
        weightRange, 
        maxAttempts: 100 
      });

      expect(result).toHaveLength(6);
      expect(warnSpy).toHaveBeenCalledWith('Max attempts reached, returning current set');
      
      warnSpy.mockRestore();
    });
  });

  describe('games configuration', () => {
    it('should have correct 6/49 game config', () => {
      expect(games.sixFourtyNine).toEqual({
        min: 1,
        max: 49,
        count: 6,
        filePath: 'data/649.csv',
        gameType: '6/49',
      });
    });

    it('should have correct Lotto Max game config', () => {
      expect(games.lottoMax).toEqual({
        min: 1,
        max: 50,
        count: 7,
        filePath: 'data/LOTTOMAX.csv',
        gameType: 'Lotto Max',
      });
    });

    it('should have correct BC49 game config', () => {
      expect(games.bcSixFourtyNine).toEqual({
        min: 1,
        max: 49,
        count: 6,
        filePath: 'data/BC49.csv',
        gameType: 'BC 49',
      });
    });
  });

  describe('re-exported functions', () => {
    it('calculateWeight should be exported and work', () => {
      expect(calculateWeight([1, 2, 3, 4, 5, 6])).toBe(21);
      expect(calculateWeight([10, 20, 30, 40, 45, 49])).toBe(194);
    });

    it('getDefaultWeightRange should be exported and work', () => {
      const range = getDefaultWeightRange('6/49');
      expect(range).not.toBeNull();
      if (range) {
        expect(range.average).toBe(152);
      }
    });
  });
});

