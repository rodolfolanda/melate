import * as fs from 'fs';
import { games, getBC49CsvData } from './melate.numbers.js';
import { generateDrawsForGame, PlayOptions } from './melate.play.js';

// Example usage:
const csvDataFilePath = fs.readFileSync(games.bcSixFourtyNine.filePath, 'utf-8');

const excludeXTopNumbers = 2;
const excludeXLastNumbers = 2;
const threshold = 2;
const warmUp = 100;
const howManyDraws = 10;

// Weight filter: ±40% from average weight (covers ~93% of historical draws)
const playOptions: PlayOptions = {
  weightPercentage: 40,  // Use 0 to disable weight filtering
};

generateDrawsForGame(games.bcSixFourtyNine, csvDataFilePath, getBC49CsvData, excludeXTopNumbers, excludeXLastNumbers, threshold, warmUp, howManyDraws, playOptions);
