import React, { useState } from 'react';

interface ValidationPanelProps {
  onValidate: (game: string, drawDate: string, myNumbers: number[], actualNumbers: number[]) => void;
  onUpdateData: () => void;
  isUpdatingData: boolean;
}

type GameType = '649' | 'LOTTOMAX' | 'BC49';

const GAMES: Array<{ value: GameType; label: string }> = [
  { value: '649', label: 'Lotto 6/49' },
  { value: 'LOTTOMAX', label: 'Lotto Max' },
  { value: 'BC49', label: 'BC/49' },
];

function parseNumbers(input: string): number[] | null {
  const numbers = input
    .split(/[,\s|]+/)
    .map(n => n.trim())
    .filter(n => n !== '')
    .map(n => parseInt(n, 10));

  if (numbers.length !== 6) return null;
  if (numbers.some(n => isNaN(n) || n < 1 || n > 49)) return null;
  if (new Set(numbers).size !== 6) return null;

  return numbers.sort((a, b) => a - b);
}

export function ValidationPanel({ onValidate, onUpdateData, isUpdatingData }: ValidationPanelProps): React.ReactElement {
  const [selectedGame, setSelectedGame] = useState<GameType>('649');
  const [drawDate, setDrawDate] = useState<string>('');
  const [myNumbers, setMyNumbers] = useState<string>('');
  const [actualNumbers, setActualNumbers] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleValidate = (): void => {
    setError('');

    // Validate draw date
    if (!drawDate) {
      setError('Please select a draw date');
      return;
    }

    // Validate my numbers
    const myNumbersArray = parseNumbers(myNumbers);
    if (!myNumbersArray) {
      setError('Your numbers must be 6 unique numbers between 1 and 49');
      return;
    }

    // Validate actual numbers
    const actualNumbersArray = parseNumbers(actualNumbers);
    if (!actualNumbersArray) {
      setError('Winning numbers must be 6 unique numbers between 1 and 49');
      return;
    }

    onValidate(selectedGame, drawDate, myNumbersArray, actualNumbersArray);
  };

  const handleClear = (): void => {
    setMyNumbers('');
    setActualNumbers('');
    setDrawDate('');
    setError('');
  };

  return (
    <div className="validation-panel">
      <div className="validation-header">
        <h2>🎯 Check Your Numbers</h2>
        <button 
          onClick={onUpdateData} 
          className="update-data-btn"
          disabled={isUpdatingData}
          title="Update lottery data from BCLC"
        >
          {isUpdatingData ? (
            <>
              <span className="spinner">⟳</span> Updating...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Update Data
            </>
          )}
        </button>
      </div>

      <div className="validation-form">
        {/* Game Selection */}
        <div className="form-group">
          <label htmlFor="game-select">Lottery Game</label>
          <select 
            id="game-select"
            value={selectedGame} 
            onChange={(e) => setSelectedGame(e.target.value as GameType)}
            className="game-select"
          >
            {GAMES.map(game => (
              <option key={game.value} value={game.value}>
                {game.label}
              </option>
            ))}
          </select>
        </div>

        {/* Draw Date */}
        <div className="form-group">
          <label htmlFor="draw-date">Draw Date</label>
          <input
            id="draw-date"
            type="date"
            value={drawDate}
            onChange={(e) => setDrawDate(e.target.value)}
            className="date-input"
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* My Numbers */}
        <div className="form-group">
          <label htmlFor="my-numbers">Your Numbers</label>
          <input
            id="my-numbers"
            type="text"
            value={myNumbers}
            onChange={(e) => setMyNumbers(e.target.value)}
            placeholder="e.g., 5, 12, 23, 34, 41, 49"
            className="numbers-input"
          />
          <p className="help-text">Enter the 6 numbers you played (separated by commas or spaces)</p>
        </div>

        {/* Actual Winning Numbers */}
        <div className="form-group">
          <label htmlFor="actual-numbers">Winning Numbers</label>
          <input
            id="actual-numbers"
            type="text"
            value={actualNumbers}
            onChange={(e) => setActualNumbers(e.target.value)}
            placeholder="e.g., 3, 15, 28, 32, 44, 48"
            className="numbers-input"
          />
          <p className="help-text">Enter the official winning numbers from the draw</p>
        </div>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Action Buttons */}
        <div className="form-actions">
          <button 
            onClick={handleValidate} 
            className="validate-btn"
            disabled={!drawDate || !myNumbers.trim() || !actualNumbers.trim()}
          >
            Check Numbers
          </button>
          <button 
            onClick={handleClear} 
            className="clear-btn"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="validation-instructions">
        <h4>How to use:</h4>
        <ol>
          <li>Select your lottery game from the dropdown</li>
          <li>Choose the draw date you want to check</li>
          <li>Enter the numbers you played</li>
          <li>Enter the official winning numbers</li>
          <li>Click "Check Numbers" to see if you won</li>
        </ol>
        <p className="help-text">💡 Tip: Click "Update Data" to get the latest results from BCLC</p>
      </div>
    </div>
  );
}
