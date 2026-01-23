import { generateRandomNumbers, GameConfig, GenerateOptions } from './melate.numbers.js';
import { getLastXNumbers, getFirstXNumbers, countNumbersInCSV } from './melate.statistics.js';
import { WeightRange, getDefaultWeightRange, calculateWeight } from './melate.weight.js';

interface PlayOptions {
  /** Weight filter percentage (e.g., 40 means ±40% from average). Set to 0 to disable. */
  weightPercentage?: number;
  /** Custom weight range (overrides weightPercentage if provided) */
  weightRange?: WeightRange;
}

async function getDrawFor(
  config: { min: number; max: number; count: number },
  dataFetcher: () => Promise<number[][]>,
  exclude: number[],
  threshold: number,
  warmUp: number,
  options?: GenerateOptions,
): Promise<number[]> {
  // Pre-load data (for potential future use with historical analysis)
  await dataFetcher();
  
  // During warm-up, we don't need to check for uniqueness - just randomize
  // This dramatically improves performance for high warm-up values
  let result: number[] = [];
  
  for (let i = 0; i <= warmUp; i++) {
    result = generateRandomNumbers(config, [], exclude, threshold, options);
  }

  return result;
}

function generateDrawsForGame(
  game: GameConfig,
  csvDataFilePath: string,
  csvDataForGame: () => Promise<number[][]>,
  excludeTop: number,
  excludeLast: number,
  threshold: number,
  warmUp: number,
  howManyDraws: number,
  playOptions?: PlayOptions,
): void {
  const topNKeys = getFirstXNumbers(countNumbersInCSV(csvDataFilePath), excludeTop);
  const lastNKeys = getLastXNumbers(countNumbersInCSV(csvDataFilePath), excludeLast);
  const excludeForGame = [...topNKeys, ...lastNKeys];

  // Determine weight range
  let weightRange: WeightRange | undefined;
  if (playOptions?.weightRange) {
    weightRange = playOptions.weightRange;
  } else if (playOptions?.weightPercentage && playOptions.weightPercentage > 0 && game.gameType) {
    weightRange = getDefaultWeightRange(game.gameType, playOptions.weightPercentage) ?? undefined;
  }

  const generateOptions: GenerateOptions | undefined = weightRange ? { weightRange } : undefined;

  console.log(`Generated numbers for ${game.gameType} game:`);
  if (weightRange) {
    console.log(`Weight filter: ${weightRange.min}-${weightRange.max} (±${weightRange.percentage}% from avg ${weightRange.average})`);
  }
  
  for (let i = 0; i < howManyDraws; i++) {
    void getDrawFor(game, csvDataForGame, excludeForGame, threshold, warmUp, generateOptions).then((draw: number[]) => {
      const weight = calculateWeight(draw);
      console.log(draw, `(weight: ${weight})`);
    });
  }
}

export { generateDrawsForGame };
export type { PlayOptions };
