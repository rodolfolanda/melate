import React from 'react';
import { ValidationPanel } from './ValidationPanel';
import { ValidationResults } from './ValidationResults';

interface ValidationResult {
  game: string;
  drawDate: string;
  myNumbers: number[];
  actualNumbers: number[];
  matchCount: number;
  matches: number[];
  prize?: string;
}

interface ValidationSectionProps {
  validationResult: ValidationResult | null;
  onValidate: (game: string, drawDate: string, myNumbers: number[], actualNumbers: number[]) => void;
  onUpdateData: () => void;
  isUpdatingData: boolean;
}

export function ValidationSection({
  validationResult,
  onValidate,
  onUpdateData,
  isUpdatingData,
}: ValidationSectionProps): React.ReactElement {
  return (
    <>
      <div className="section-panel">
        <ValidationPanel
          onValidate={onValidate}
          onUpdateData={onUpdateData}
          isUpdatingData={isUpdatingData}
        />
      </div>
      
      {validationResult && (
        <div className="section-panel">
          <ValidationResults
            game={validationResult.game}
            drawDate={validationResult.drawDate}
            myNumbers={validationResult.myNumbers}
            actualNumbers={validationResult.actualNumbers}
            matchCount={validationResult.matchCount}
            matches={validationResult.matches}
            prize={validationResult.prize}
          />
        </div>
      )}
    </>
  );
}
