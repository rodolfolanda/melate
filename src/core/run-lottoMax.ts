import * as fs from 'fs';
import { games, getLottoMaxCsvData } from './melate.numbers.js';
import { generateDrawsForGame, PlayOptions } from './melate.play.js';

// Example usage:
const csvDataFilePath = fs.readFileSync(games.lottoMax.filePath, 'utf-8');

const excludeXTopNumbers = 3;
const excludeXLastNumbers = 3;
const threshold = 2;
const warmUp = 100;
const howManyDraws = 1;

// Weight filter: ±40% from average weight (covers ~94% of historical draws)
const playOptions: PlayOptions = {
  weightPercentage: 40,  // Use 0 to disable weight filtering
};

generateDrawsForGame(games.lottoMax, csvDataFilePath, getLottoMaxCsvData, excludeXTopNumbers, excludeXLastNumbers, threshold, warmUp, howManyDraws, playOptions);