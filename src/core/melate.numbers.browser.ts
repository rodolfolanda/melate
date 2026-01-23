import { processCsvFileBrowser } from './melate.history.browser';
import { WeightRange, isValidWeight, calculateWeight, getDefaultWeightRange } from './melate.weight';

let csvDataFor649: Promise<number[][]> | null = null;
let csvDataForLottoMax: Promise<number[][]> | null = null;
let csvDataForBC49: Promise<number[][]> | null = null;

const games: { [game: string]: GameConfig } = {
  sixFourtyNine: { min: 1, max: 49, count: 6, filePath: 'data/649.csv', gameType: '6/49' },
  lottoMax: { min: 1, max: 50, count: 7, filePath: 'data/LOTTOMAX.csv', gameType: 'Lotto Max' },
  bcSixFourtyNine: { min: 1, max: 49, count: 6, filePath: 'data/BC49.csv', gameType: 'BC 49' },   
};

interface GameConfig {
    min: number;
    max: number;
    count: number;
    filePath: string
    gameType?: string
}

interface GenerateOptions {
  weightRange?: WeightRange;
  maxAttempts?: number;
}

function get649CsvData(): Promise<number[][]> {
  csvDataFor649 ??= processCsvFileBrowser(games.sixFourtyNine.filePath);
  return csvDataFor649;
}

function getLottoMaxCsvData(): Promise<number[][]> {
  csvDataForLottoMax ??= processCsvFileBrowser(games.lottoMax.filePath);
  return csvDataForLottoMax;
}

function getBC49CsvData(): Promise<number[][]> {
  csvDataForBC49 ??= processCsvFileBrowser(games.bcSixFourtyNine.filePath);
  return csvDataForBC49;
}

function isUniqueSet(numbers: number[], existingSets: number[][], threshold = 0): boolean {
  return !existingSets.some(set => {
    const commonNumbers = set.filter(num => numbers.includes(num));
    return commonNumbers.length >= set.length - threshold;
  });
}

function generateRandomNumbers(
  config: { min: number, max: number, count: number },
  existingSets: number[][],
  exclude: number[],
  threshold = 0,
  options?: GenerateOptions
): number[] {
  const { min, max, count } = config;
  let numbers: number[] = [];
  let attempts = 0;
  const maxAttempts = options?.maxAttempts ?? 10000;
  const maxInnerAttempts = 1000;
  
  do {
    numbers = [];
    let innerAttempts = 0;
    while (numbers.length < count) {
      if (innerAttempts++ > maxInnerAttempts) {
        console.error('Too many attempts to generate numbers. Check exclude list.');
        throw new Error('Unable to generate valid numbers with current exclusion rules');
      }
      const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
      if (!numbers.includes(randomNumber) && !exclude.includes(randomNumber)) {
        numbers.push(randomNumber);
      }
    }
    numbers.sort((a, b) => a - b);
    attempts++;
    
    if (attempts > maxAttempts) {
      console.warn('Max attempts reached, returning current set');
      break;
    }

    // Check uniqueness
    if (!isUniqueSet(numbers, existingSets, threshold)) {
      continue;
    }

    // Check weight range if specified
    if (options?.weightRange && !isValidWeight(numbers, options.weightRange)) {
      continue;
    }

    // All checks passed
    break;
  } while (true);
  
  return numbers;
}

export { generateRandomNumbers, games, get649CsvData, getLottoMaxCsvData, getBC49CsvData, calculateWeight, getDefaultWeightRange };
export type { GameConfig, GenerateOptions, WeightRange };
