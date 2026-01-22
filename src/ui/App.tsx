import { useState } from 'react';
import { useLotteryGenerator } from './hooks/useLotteryGenerator';
import { ThemeToggle } from './components/ThemeToggle';
import { type ExportMetadata } from '../core/melate.export';
import { Sidebar, type SidebarSection } from './components/Sidebar';
import { GeneratorSection } from './components/GeneratorSection';
import { StatisticsSection } from './components/StatisticsSection';
import { ValidationSection } from './components/ValidationSection';
import ResultsViewer from './components/ResultsViewer';
import { Login } from './components/Login';
import { useAuth } from './hooks/useAuth';

// Helper function to create export metadata
function createExportMetadata(state: {
  generatedNumbers: number[][];
  config: {
    excludeTop: number;
    excludeBottom: number;
    threshold: number;
    warmUpIterations: number;
    warmUpOnce: boolean;
  };
  dateFilterPreset: string;
  customDateRange: { from: Date | null; to: Date | null };
  excludedNumbers: number[];
}, gameType: string): ExportMetadata {
  return {
    game: gameType,
    generatedDate: new Date(),
    totalDraws: state.generatedNumbers.length,
    configuration: {
      excludeTop: state.config.excludeTop,
      excludeBottom: state.config.excludeBottom,
      threshold: state.config.threshold,
      warmUpIterations: state.config.warmUpIterations,
      warmUpOnce: state.config.warmUpOnce,
    },
    dateFilter: {
      preset: state.dateFilterPreset,
      customRange: {
        start: state.customDateRange.from ?? new Date(),
        end: state.customDateRange.to ?? new Date(),
      },
    },
    generatorVersion: '1.0.0',
    excludedNumbers: state.excludedNumbers,
  };
}

interface ValidationResult {
  game: string;
  drawDate: string;
  myNumbers: number[];
  actualNumbers: number[];
  matchCount: number;
  matches: number[];
  prize?: string;
}

interface AppContentProps {
  activeSection: SidebarSection;
  state: ReturnType<typeof useLotteryGenerator>['state'];
  currentGame: { gameType?: string; max: number };
  exportMetadata: ExportMetadata;
  validationResult: ValidationResult | null;
  isUpdatingData: boolean;
  onGameChange: (game: GameKey) => void;
  onConfigChange: (config: Partial<ReturnType<typeof useLotteryGenerator>['state']['config']>) => void;
  onGenerate: () => void;
  onClearHistory: () => void;
  onNumberToggle: (num: number) => void;
  onDateFilterPresetChange: ReturnType<typeof useLotteryGenerator>['setDateFilterPreset'];
  onCustomDateRangeChange: (range: { from: Date | null; to: Date | null }) => void;
  onValidate: (game: string, drawDate: string, myNumbers: number[], actualNumbers: number[]) => void;
  onUpdateData: () => void;
}

type GameKey = 'sixFourtyNine' | 'lottoMax' | 'bcSixFourtyNine';

function AppContent({
  activeSection,
  state,
  currentGame,
  exportMetadata,
  validationResult,
  isUpdatingData,
  onGameChange,
  onConfigChange,
  onGenerate,
  onClearHistory,
  onNumberToggle,
  onDateFilterPresetChange,
  onCustomDateRangeChange,
  onValidate,
  onUpdateData,
}: AppContentProps): React.JSX.Element {
  return (
    <div className="app-content-wrapper">
      {activeSection === 'generator' && (
        <GeneratorSection
          state={state}
          currentGameName={currentGame.gameType ?? 'Unknown'}
          onGameChange={onGameChange}
          onConfigChange={onConfigChange}
          onGenerate={onGenerate}
          onClearHistory={onClearHistory}
          exportMetadata={exportMetadata}
        />
      )}

      {activeSection === 'statistics' && (
        <StatisticsSection
          historicalData={state.historicalData}
          maxNumber={currentGame.max}
          excludedNumbers={state.excludedNumbers}
          onNumberToggle={onNumberToggle}
          dateFilterPreset={state.dateFilterPreset}
          customDateRange={state.customDateRange}
          onDateFilterPresetChange={onDateFilterPresetChange}
          onCustomDateRangeChange={onCustomDateRangeChange}
          minDate={state.minDate}
          maxDate={state.maxDate}
          manuallyExcludedNumbers={state.manuallyExcludedNumbers}
          filteredDraws={state.filteredDraws}
        />
      )}

      {activeSection === 'validation' && (
        <ValidationSection
          validationResult={validationResult}
          onValidate={onValidate}
          onUpdateData={onUpdateData}
          isUpdatingData={isUpdatingData}
        />
      )}

      {activeSection === 'results' && (
        <ResultsViewer
          selectedGame={state.selectedGame}
          onGameChange={onGameChange}
        />
      )}
    </div>
  );
}

function App(): React.JSX.Element {
  const { isAuthenticated } = useAuth();
  const [activeSection, setActiveSection] = useState<SidebarSection>('generator');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isUpdatingData, setIsUpdatingData] = useState(false);
  
  const {
    state,
    setSelectedGame,
    updateConfig,
    generateNumbers,
    clearHistory,
    getCurrentGame,
    setDateFilterPreset,
    setCustomDateRange,
    toggleManualExclusion,
  } = useLotteryGenerator();

  const currentGame = getCurrentGame();

  const handleNumberToggle = (number: number): void => {
    toggleManualExclusion(number);
  };

  const handleValidate = (game: string, drawDate: string, myNumbers: number[], actualNumbers: number[]): void => {
    const matches = myNumbers.filter(num => actualNumbers.includes(num));
    const matchCount = matches.length;
    
    let prize: string | undefined;
    if (matchCount === 6) prize = 'JACKPOT';
    else if (matchCount === 5) prize = 'Second Prize';
    else if (matchCount === 4) prize = 'Third Prize';
    else if (matchCount === 3) prize = 'Fourth Prize';
    else if (matchCount === 2) prize = 'Free Play';
    
    setValidationResult({
      game,
      drawDate,
      myNumbers,
      actualNumbers,
      matchCount,
      matches: matches.sort((a, b) => a - b),
      prize,
    });
  };

  const handleUpdateData = async (): Promise<void> => {
    setIsUpdatingData(true);
    try {
      // Since this is a browser app, we can't directly run the Node.js script
      // Instead, we'll provide instructions to the user
      const userConfirmed = confirm(
        'To update the lottery data:\n\n' +
        '1. Open a terminal\n' +
        '2. Run: npm run update:data\n' +
        '3. Refresh this page\n\n' +
        'Would you like to see these instructions again?'
      );
      
      if (userConfirmed) {
        alert(
          '📋 Copy this command:\n\n' +
          'npm run update:data\n\n' +
          '💡 Tip: You can also run this from VS Code\'s terminal'
        );
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsUpdatingData(false);
    }
  };

  const exportMetadata = createExportMetadata(state, currentGame.gameType ?? 'Unknown');

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        hasHistoricalData={state.historicalData.length > 0}
      />
      
      <div className="app-main-content">
        <ThemeToggle />
        
        <AppContent
          activeSection={activeSection}
          state={state}
          currentGame={currentGame}
          exportMetadata={exportMetadata}
          validationResult={validationResult}
          isUpdatingData={isUpdatingData}
          onGameChange={setSelectedGame}
          onConfigChange={updateConfig}
          onGenerate={(): void => { void generateNumbers(); }}
          onClearHistory={clearHistory}
          onNumberToggle={handleNumberToggle}
          onDateFilterPresetChange={setDateFilterPreset}
          onCustomDateRangeChange={setCustomDateRange}
          onValidate={handleValidate}
          onUpdateData={handleUpdateData}
        />
      </div>
    </div>
  );
}

export default App;
