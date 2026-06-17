import React, { useEffect } from 'react';
import { Play, Sparkles, BookOpen, PenTool, Swords } from 'lucide-react';
import { GameMode } from '../types';
import { speak } from '../utils/speech';
import { playPop, playSuccess } from '../utils/audio';

interface MainMenuProps {
  onSelectMode: (mode: GameMode) => void;
  onSelectAZOrder: () => void;
}

export default function MainMenu({ onSelectMode, onSelectAZOrder }: MainMenuProps) {
  useEffect(() => {
    // Welcoming speech on load
    speak("Welcome, little ninja! Choose a game board to start learning your letters!", 1.05, 1.35);
  }, []);

  const handleSelect = (mode: GameMode) => {
    if (mode === 'AZ_ORDER') {
      onSelectAZOrder();
    } else {
      onSelectMode(mode);
    }
    playSuccess();
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FFFDF6] p-5 w-full h-full relative select-none overflow-y-auto scrollbar-none">
      
      {/* Cartoon Crest or Title panel */}
      <div className="text-center mt-3 flex flex-col items-center">
        <div className="relative animate-bounce mb-1">
          <span className="text-5xl filter drop-shadow">🥷</span>
          <span className="absolute -top-1 -right-2 text-xl">✨</span>
        </div>

        <h1 className="text-4xl font-black tracking-tighter text-[#333333] mt-2 uppercase font-display leading-none">
          ABC <span className="text-[#FF6B6B]">NINJA</span>
        </h1>
        <p className="text-[10px] text-[#333333]/70 uppercase tracking-widest font-black mt-1 bg-yellow-300 px-2 py-0.5 rounded-md border-2 border-[#333333]">
          Play & Learn Preschool Academy
        </p>
      </div>

      {/* Grid of Learning Boards */}
      <div className="flex-1 flex flex-col justify-center gap-3.5 my-5">
        
        {/* Module 1: Free Slice */}
        <button
          onClick={() => handleSelect('CLASSIC')}
          onMouseEnter={playPop}
          onTouchStart={playPop}
          className="group flex items-center gap-4 bg-[#FF6B6B] hover:bg-[#ff8282] border-4 border-[#333333] p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-y-[-2px] active:translate-y-[2px] text-left transition duration-150"
        >
          <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#333333] flex items-center justify-center text-3xl group-hover:rotate-12 transition">
            🍉
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wide flex items-center gap-1">
              Classic Slice <Swords size={12} className="stroke-[3]" />
            </h3>
            <p className="text-[10px] text-white font-medium leading-snug">
              Slash flying letters to learn pronunciation and words!
            </p>
          </div>
        </button>

        {/* Module 2: A-Z Order */}
        <button
          onClick={() => handleSelect('AZ_ORDER')}
          onMouseEnter={playPop}
          onTouchStart={playPop}
          className="group flex items-center gap-4 bg-[#4ECDC4] hover:bg-[#5edfd4] border-4 border-[#333333] p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-y-[-2px] active:translate-y-[2px] text-left transition duration-150"
        >
          <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#333333] flex items-center justify-center text-3xl group-hover:rotate-12 transition">
            ⭐
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wide flex items-center gap-1">
              A to Z Order <Sparkles size={11} className="fill-white" />
            </h3>
            <p className="text-[10px] text-white font-medium leading-snug">
              Follow and slice letters from A to Z in perfect order!
            </p>
          </div>
        </button>

        {/* Module 3: Word Speller */}
        <button
          onClick={() => handleSelect('WORD_SPELL')}
          onMouseEnter={playPop}
          onTouchStart={playPop}
          className="group flex items-center gap-4 bg-[#FFCF40] hover:bg-[#ffd863] border-4 border-[#333333] p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-y-[-2px] active:translate-y-[2px] text-left text-white transition duration-150"
        >
          <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#333333] flex items-center justify-center text-3xl group-hover:rotate-12 transition">
            🐶
          </div>
          <div>
            <h3 className="text-sm font-black text-[#333333] uppercase tracking-wide flex items-center gap-1">
              Spelling Words <BookOpen size={12} className="stroke-[3]" />
            </h3>
            <p className="text-[10px] text-[#333333]/90 font-medium leading-snug">
              Slice letters of beautiful target words like CAT or SUN!
            </p>
          </div>
        </button>

        {/* Module 4: Letter Tracing Scroll */}
        <button
          onClick={() => handleSelect('TRACING')}
          onMouseEnter={playPop}
          onTouchStart={playPop}
          className="group flex items-center gap-4 bg-[#a2d2ff] hover:bg-[#bde0fe] border-4 border-[#333333] p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] hover:translate-y-[-2px] active:translate-y-[2px] text-left transition duration-150"
        >
          <div className="w-12 h-12 rounded-xl bg-white border-2 border-[#333333] flex items-center justify-center text-3xl group-hover:rotate-12 transition">
            📜
          </div>
          <div>
            <h3 className="text-sm font-black text-[#333333] uppercase tracking-wide flex items-center gap-1">
              Letter Tracing <PenTool size={11} className="stroke-[3]" />
            </h3>
            <p className="text-[10px] text-[#333333]/90 font-medium leading-snug">
              Guide the glowing stars to draw and write alphabet shapes!
            </p>
          </div>
        </button>

      </div>

      {/* Dojo Wooden Mat bottom note */}
      <footer className="text-center text-[10px] text-[#333333]/70 font-black mb-1 bg-stone-100 rounded-md py-1 border border-dashed border-[#333333]/30">
        🏯 Ninja training builds spelling agility!
      </footer>
    </div>
  );
}
