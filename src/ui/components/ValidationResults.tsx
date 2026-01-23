import React from 'react';
import { LotteryBall } from './LotteryBall';

interface ValidationResultsProps {
  game: string;
  drawDate: string;
  myNumbers: number[];
  actualNumbers: number[];
  matchCount: number;
  matches: number[];
  prize?: string;
}

function getPrizeMessage(matchCount: number): { text: string; emoji: string; className: string } {
  if (matchCount === 6) {
    return { text: 'JACKPOT! You matched all 6 numbers!', emoji: '🎉', className: 'jackpot' };
  } else if (matchCount === 5) {
    return { text: 'Second Prize! You matched 5 numbers!', emoji: '🥈', className: 'second' };
  } else if (matchCount === 4) {
    return { text: 'Third Prize! You matched 4 numbers!', emoji: '🥉', className: 'third' };
  } else if (matchCount === 3) {
    return { text: 'Fourth Prize! You matched 3 numbers!', emoji: '🎖️', className: 'fourth' };
  } else if (matchCount === 2) {
    return { text: 'Free Play! You matched 2 numbers!', emoji: '🎫', className: 'free-play' };
  } else {
    return { text: 'No prize this time. Better luck next draw!', emoji: '💪', className: 'no-prize' };
  }
}

export function ValidationResults({ 
  game, 
  drawDate, 
  myNumbers, 
  actualNumbers, 
  matchCount, 
  matches,
  // prize prop available for future use if needed
}: ValidationResultsProps): React.ReactElement {
  const prizeInfo = getPrizeMessage(matchCount);

  return (
    <div className="validation-results">
      <div className="result-header">
        <h2>🎯 Validation Result</h2>
        <div className="result-meta">
          <span className="result-game">{game}</span>
          <span className="result-date">{new Date(drawDate).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</span>
        </div>
      </div>

      {/* Prize Status */}
      <div className={`prize-status ${prizeInfo.className}`}>
        <div className="prize-emoji">{prizeInfo.emoji}</div>
        <div className="prize-text">{prizeInfo.text}</div>
      </div>

      {/* Match Summary */}
      <div className="match-summary">
        <div className="match-count-display">
          <div className="match-count-number">{matchCount}</div>
          <div className="match-count-label">Number{matchCount !== 1 ? 's' : ''} Matched</div>
        </div>
      </div>

      {/* Numbers Comparison */}
      <div className="numbers-comparison">
        <div className="numbers-section">
          <h3>Your Numbers</h3>
          <div className="lottery-balls-container">
            {myNumbers.map((num, idx) => (
              <div 
                key={idx}
                className={`lottery-ball ${matches.includes(num) ? 'matched' : 'not-matched'}`}
              >
                <span className="lottery-ball-number">{num}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="numbers-section">
          <h3>Winning Numbers</h3>
          <div className="lottery-balls-container">
            {actualNumbers.map((num, idx) => (
              <LotteryBall key={idx} number={num} />
            ))}
          </div>
        </div>
      </div>

      {/* Matched Numbers Highlight */}
      {matches.length > 0 && (
        <div className="matched-numbers-highlight">
          <h3>✨ Your Matched Numbers</h3>
          <div className="lottery-balls-container">
            {matches.map((num, idx) => (
              <div key={idx} className="lottery-ball matched highlight">
                <span className="lottery-ball-number">{num}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
