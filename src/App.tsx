import React, { useState } from 'react';
import { GameMode } from './types';
import AndroidEmulator from './components/AndroidEmulator';
import MainMenu from './components/MainMenu';
import SlicingGame from './components/SlicingGame';
import WordSpellGame from './components/WordSpellGame';
import LetterTraceGame from './components/LetterTraceGame';

export default function App() {
  const [mode, setMode] = useState<GameMode>('MENU');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Controller back transition
  const handleBackToMenu = () => {
    setMode('MENU');
  };

  return (
    <AndroidEmulator soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled}>
      {mode === 'MENU' && (
        <MainMenu
          onSelectMode={setMode}
          onSelectAZOrder={() => setMode('AZ_ORDER')}
        />
      )}

      {mode === 'CLASSIC' && (
        <SlicingGame
          mode="CLASSIC"
          soundEnabled={soundEnabled}
          onBack={handleBackToMenu}
        />
      )}

      {mode === 'AZ_ORDER' && (
        <SlicingGame
          mode="AZ_ORDER"
          soundEnabled={soundEnabled}
          onBack={handleBackToMenu}
        />
      )}

      {mode === 'WORD_SPELL' && (
        <WordSpellGame
          soundEnabled={soundEnabled}
          onBack={handleBackToMenu}
        />
      )}

      {mode === 'TRACING' && (
        <LetterTraceGame
          soundEnabled={soundEnabled}
          onBack={handleBackToMenu}
        />
      )}
    </AndroidEmulator>
  );
}
