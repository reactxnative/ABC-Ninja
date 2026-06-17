import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Award } from 'lucide-react';
import { alphabetData, getAlphabetItem } from '../data/alphabetData';
import { speakLetterAndWord, speakPraise } from '../utils/speech';
import { playSlice, playSuccess, playPop } from '../utils/audio';
import { motion, AnimatePresence } from 'motion/react';

interface LetterTraceGameProps {
  onBack: () => void;
  soundEnabled: boolean;
}

// Coordinate guides scaled to a 400x400 trace grid
const letterTraces: Record<string, { x: number; y: number }[]> = {
  A: [{ x: 100, y: 340 }, { x: 200, y: 80 }, { x: 300, y: 340 }, { x: 140, y: 230 }, { x: 260, y: 230 }],
  B: [{ x: 120, y: 80 }, { x: 120, y: 340 }, { x: 250, y: 145 }, { x: 260, y: 275 }, { x: 120, y: 210 }],
  C: [{ x: 290, y: 120 }, { x: 170, y: 90 }, { x: 120, y: 210 }, { x: 170, y: 330 }, { x: 290, y: 300 }],
  D: [{ x: 120, y: 80 }, { x: 120, y: 340 }, { x: 280, y: 210 }, { x: 240, y: 100 }, { x: 120, y: 340 }],
  E: [{ x: 280, y: 80 }, { x: 130, y: 80 }, { x: 130, y: 210 }, { x: 240, y: 210 }, { x: 130, y: 340 }, { x: 280, y: 340 }],
  F: [{ x: 280, y: 80 }, { x: 130, y: 80 }, { x: 130, y: 210 }, { x: 240, y: 210 }, { x: 130, y: 340 }],
  G: [{ x: 280, y: 120 }, { x: 180, y: 80 }, { x: 120, y: 210 }, { x: 180, y: 340 }, { x: 280, y: 340 }, { x: 280, y: 240 }, { x: 210, y: 240 }],
  H: [{ x: 120, y: 80 }, { x: 120, y: 340 }, { x: 120, y: 210 }, { x: 280, y: 210 }, { x: 280, y: 80 }, { x: 280, y: 340 }],
  I: [{ x: 140, y: 80 }, { x: 260, y: 80 }, { x: 200, y: 80 }, { x: 200, y: 340 }, { x: 140, y: 340 }, { x: 260, y: 340 }],
  J: [{ x: 260, y: 80 }, { x: 260, y: 290 }, { x: 180, y: 340 }, { x: 120, y: 290 }],
  K: [{ x: 130, y: 80 }, { x: 130, y: 340 }, { x: 130, y: 210 }, { x: 270, y: 80 }, { x: 130, y: 210 }, { x: 270, y: 340 }],
  L: [{ x: 130, y: 80 }, { x: 130, y: 340 }, { x: 270, y: 340 }],
  M: [{ x: 100, y: 340 }, { x: 100, y: 80 }, { x: 200, y: 210 }, { x: 300, y: 80 }, { x: 300, y: 340 }],
  N: [{ x: 110, y: 340 }, { x: 110, y: 80 }, { x: 290, y: 340 }, { x: 290, y: 80 }],
  O: [{ x: 200, y: 80 }, { x: 110, y: 210 }, { x: 200, y: 340 }, { x: 290, y: 210 }, { x: 200, y: 80 }],
  P: [{ x: 120, y: 340 }, { x: 120, y: 80 }, { x: 260, y: 150 }, { x: 120, y: 210 }],
  Q: [{ x: 200, y: 80 }, { x: 110, y: 210 }, { x: 200, y: 340 }, { x: 290, y: 210 }, { x: 200, y: 80 }, { x: 220, y: 260 }, { x: 290, y: 340 }],
  R: [{ x: 120, y: 340 }, { x: 120, y: 80 }, { x: 260, y: 145 }, { x: 120, y: 210 }, { x: 260, y: 340 }],
  S: [{ x: 280, y: 110 }, { x: 200, y: 80 }, { x: 120, y: 170 }, { x: 280, y: 250 }, { x: 200, y: 340 }, { x: 120, y: 310 }],
  T: [{ x: 110, y: 80 }, { x: 290, y: 80 }, { x: 200, y: 80 }, { x: 200, y: 340 }],
  U: [{ x: 120, y: 85 }, { x: 120, y: 270 }, { x: 200, y: 340 }, { x: 280, y: 270 }, { x: 280, y: 85 }],
  V: [{ x: 100, y: 80 }, { x: 200, y: 340 }, { x: 300, y: 80 }],
  W: [{ x: 90, y: 80 }, { x: 140, y: 340 }, { x: 200, y: 180 }, { x: 260, y: 340 }, { x: 310, y: 80 }],
  X: [{ x: 110, y: 80 }, { x: 290, y: 340 }, { x: 110, y: 340 }, { x: 290, y: 80 }],
  Y: [{ x: 100, y: 80 }, { x: 200, y: 210 }, { x: 300, y: 80 }, { x: 200, y: 210 }, { x: 200, y: 340 }],
  Z: [{ x: 110, y: 80 }, { x: 290, y: 80 }, { x: 110, y: 340 }, { x: 290, y: 340 }]
};

export default function LetterTraceGame({ onBack, soundEnabled }: LetterTraceGameProps) {
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const currentLetterInfo = alphabetData[currentLetterIdx];
  const { letter, word, color, emoji } = currentLetterInfo;

  const tracePoints = letterTraces[letter] || [{ x: 200, y: 100 }, { x: 200, y: 300 }];
  const [visitedCount, setVisitedCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [ninjaStars, setNinjaStars] = useState<{ x: number; y: number; active: boolean }[]>([]);
  const [userStroke, setUserStroke] = useState<{ x: number; y: number }[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Confetti particles for completion
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number; color: string; size: number; vx: number; vy: number; rotation: number }[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize nodes for current letter
  useEffect(() => {
    setNinjaStars(
      tracePoints.map((pt, idx) => ({
        x: pt.x,
        y: pt.y,
        active: idx === 0 // only start with the first node active
      }))
    );
    setVisitedCount(0);
    setIsCompleted(false);
    setUserStroke([]);
    setConfetti([]);

    if (soundEnabled) {
      playPop();
    }
    // announce letter
    speakLetterAndWord(letter, word);
  }, [currentLetterIdx, soundEnabled]);

  const handleNext = () => {
    setCurrentLetterIdx((prev) => (prev + 1) % alphabetData.length);
  };

  const handlePrev = () => {
    setCurrentLetterIdx((prev) => (prev - 1 + alphabetData.length) % alphabetData.length);
  };

  const handleReset = () => {
    setNinjaStars(
      tracePoints.map((pt, idx) => ({
        x: pt.x,
        y: pt.y,
        active: idx === 0
      }))
    );
    setVisitedCount(0);
    setIsCompleted(false);
    setUserStroke([]);
    setConfetti([]);
    speakLetterAndWord(letter, word);
    if (soundEnabled) playPop();
  };

  // Convert client touches/mouse events to local grid points
  const getLocalCoords = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    // Convert from pixel rectangle size to 400x400 normalized coordinates
    const localX = ((clientX - rect.left) / rect.width) * 400;
    const localY = ((clientY - rect.top) / rect.height) * 400;

    return { x: localX, y: localY };
  };

  const triggerCompletionConfetti = () => {
    const colors = ['#ffd700', '#ff2a6d', '#05d9e8', '#01012b', '#b5179e', '#00f5d4', '#ff5400', '#7209b7'];
    const particles = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      x: 200 + (Math.random() - 0.5) * 60,
      y: 200 + (Math.random() - 0.5) * 60,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.8) * 12 - 5,
      rotation: Math.random() * 360,
    }));
    setConfetti(particles);

    // Animating physics for confetti
    let ticks = 0;
    const anim = setInterval(() => {
      setConfetti((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.3, // gravity
            rotation: p.rotation + p.vx,
          }))
          .filter((p) => p.y < 460)
      );
      ticks++;
      if (ticks > 120) {
        clearInterval(anim);
      }
    }, 16);
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const coords = getLocalCoords(e);
    if (!coords) return;

    setIsDrawing(true);
    setUserStroke([coords]);
    checkCheckpoints(coords);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const coords = getLocalCoords(e);
    if (!coords) return;

    setUserStroke((prev) => [...prev.slice(-15), coords]); // trailing brush buffer
    checkCheckpoints(coords);
  };

  const handleEnd = () => {
    setIsDrawing(false);
    setUserStroke([]);
  };

  const checkCheckpoints = (pt: { x: number; y: number }) => {
    if (isCompleted) return;

    const currentTargetIdx = visitedCount;
    if (currentTargetIdx >= ninjaStars.length) return;

    const targetNode = ninjaStars[currentTargetIdx];
    const dist = Math.hypot(pt.x - targetNode.x, pt.y - targetNode.y);

    // Tolerance range for toddler friendly swipes
    const maxDistance = 38;

    if (dist <= maxDistance) {
      if (soundEnabled) {
        playSlice();
      }

      // Progress node
      const nextVisitedCount = visitedCount + 1;
      setVisitedCount(nextVisitedCount);

      // Light up the next active star
      setNinjaStars((prev) =>
        prev.map((star, idx) => ({
          ...star,
          active: idx <= nextVisitedCount
        }))
      );

      // Check if letter fully completed
      if (nextVisitedCount >= ninjaStars.length) {
        setIsCompleted(true);
        setIsDrawing(false);
        setUserStroke([]);
        if (soundEnabled) {
          playSuccess();
        }
        triggerCompletionConfetti();
        speakPraise();
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FFFDF6] p-4 select-none relative w-full h-full text-[#333333]">
      {/* Upper Navigation Pane */}
      <div className="flex items-center justify-between z-20 bg-white border-4 border-[#333333] p-2.5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)]-sm">
        <button
          onClick={onBack}
          className="bg-white hover:bg-zinc-50 text-[#333333] p-1.5 px-2.5 rounded-xl flex items-center justify-center border-2 border-[#333333] active:translate-y-0.5 transition"
        >
          <ArrowLeft size={16} className="stroke-[3]" />
          <span className="ml-1 text-[11px] font-black uppercase tracking-wide">Back</span>
        </button>

        <div className="text-center">
          <span className="text-3xl filter drop-shadow font-black text-[#FF6B6B] font-display">
            {letter}
          </span>
          <span className="text-[10px] block text-[#333333]/80 uppercase tracking-widest font-black leading-none mt-0.5">
            {word.toUpperCase()}
          </span>
        </div>

        <button
          onClick={handleReset}
          className="bg-white hover:bg-stone-50 text-[#333333] p-2 rounded-xl border-2 border-[#333333] active:translate-y-0.5 transition"
          title="Restart Trace"
        >
          <RotateCcw size={15} className="stroke-[2.5]" />
        </button>
      </div>

      {/* Subtext Learning Card */}
      <div className="bg-white border-4 border-[#333333] py-2 px-3 rounded-xl text-center mt-3 mx-auto max-w-xs z-10 shadow-[3px_3px_0px_0px_rgba(51,51,51,1)]">
        <p className="text-[10.5px] font-black text-[#333333]">
          ✨ TRACE CHECKPOINTS FOR <span className="font-black text-[#FF6B6B] uppercase">{word}</span>!
        </p>
      </div>

      {/* Tracing Sandbox Scroll */}
      <div className="flex-1 flex items-center justify-center my-3 relative">
        <div 
          ref={containerRef}
          className="relative w-full max-w-[285px] aspect-square bg-[#FFFDF6] rounded-3xl border-4 border-[#333333] shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] overflow-hidden cursor-crosshair flex items-center justify-center"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          style={{ touchAction: 'none' }}
        >
          {/* Playful comic graph-paper background grid */}
          <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{
            backgroundImage: 'radial-gradient(#333333 1.5px, transparent 1.5px)',
            backgroundSize: '16px 16px'
          }} />

          {/* BACKGROUND TRACE SHAPE (Light Chalk line showing target path) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.09]" viewBox="0 0 400 400">
            <polyline
              points={tracePoints.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#333333"
              strokeWidth="56"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* COMPLETED PATH HIGHLIGHT (Glows beautifully as they touch points) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none animate-pulse" viewBox="0 0 400 400">
            {visitedCount > 0 && (
              <polyline
                points={tracePoints.slice(0, visitedCount + 1).map(p => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth="32"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-95"
              />
            )}
          </svg>

          {/* DOTTED PATH GUIDES */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25" viewBox="0 0 400 400">
            <polyline
              points={tracePoints.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#333333"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="12, 12"
            />
          </svg>

          {/* USER SWIPE TRAIL BRUSH */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
            {userStroke.length > 1 && (
              <polyline
                points={userStroke.map(p => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#333333"
                strokeWidth="14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {userStroke.length > 1 && (
              <polyline
                points={userStroke.map(p => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#4ECDC4"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {/* RENDERING THE SWIPE CONNECTIVE NINJA TARGETS */}
          {ninjaStars.map((star, idx) => {
            const isCompletedPt = idx < visitedCount;
            const isCurrentTarget = idx === visitedCount;

            return (
              <div
                key={idx}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300"
                style={{
                  left: `${(star.x / 400) * 100}%`,
                  top: `${(star.y / 400) * 100}%`
                }}
              >
                {/* Node representation (Star or Completed emblem) */}
                <AnimatePresence>
                  {isCompletedPt ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1, rotate: 180 }}
                      className="w-8 h-8 bg-[#4ECDC4] rounded-full flex items-center justify-center border-2 border-[#333333] shadow"
                    >
                      <span className="text-[11px] font-black text-white">✓</span>
                    </motion.div>
                  ) : star.active ? (
                    <motion.div
                      animate={isCurrentTarget ? { 
                        scale: [1, 1.25, 1],
                        rotate: [0, 90, 0]
                      } : {}}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-[#333333] shadow-md ${
                        isCurrentTarget 
                          ? 'bg-[#FFCF40] text-[#333333]' 
                          : 'bg-stone-200 border-[#333333] text-stone-600'
                      }`}
                    >
                      {/* Interactive Guide Node Number */}
                      <span className="text-sm font-black font-display select-none">
                        {idx + 1}
                      </span>
                      
                      {/* Star glow overlay for active node */}
                      {isCurrentTarget && (
                        <div className="absolute inset-0 rounded-full bg-[#FFCF40] animate-ping opacity-35" />
                      )}
                    </motion.div>
                  ) : (
                    // Inactive future target, translucent
                    <div className="w-6 h-6 rounded-full bg-stone-100 border-2 border-stone-300 flex items-center justify-center text-[10px] text-stone-400 font-black">
                      {idx + 1}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* CELEBRATION COMPLETED EMBLEM */}
          <AnimatePresence>
            {isCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.1, rotate: -30 }}
                animate={{ opacity: 1, scale: 1.1, rotate: 0 }}
                className="absolute inset-0 bg-[#FFFDF6]/95 flex flex-col items-center justify-center p-6 text-center select-none z-30"
              >
                <motion.div
                  animate={{ scale: [1, 1.08, 1], y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] border-4 border-[#333333] mb-4"
                  style={{ backgroundColor: color }}
                >
                  {emoji}
                </motion.div>
                <h3 className="text-2xl font-black text-[#333333] tracking-tighter uppercase font-display leading-none">
                  {letter} IS FOR <span className="text-[#FF6B6B]">{word}</span>!
                </h3>
                <p className="text-[#333333]/85 text-xs tracking-wider mt-1.5 font-black uppercase">
                  "{currentLetterInfo.phonetic.toUpperCase()}" SOUND!
                </p>

                {/* Return button inside modal */}
                <button
                  onClick={handleNext}
                  className="mt-5 bg-[#FFCF40] hover:bg-[#ffe172] text-[#333333] font-black text-xs px-5 py-3 rounded-xl border-2 border-[#333333] shadow-[3px_3px_0px_0px_rgba(51,51,51,1)] uppercase tracking-wider flex items-center gap-1.5 active:translate-y-0.5 transition"
                >
                  Next Letter <ArrowRight size={14} className="stroke-[2.5]" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Confetti physics elements render wrapper */}
          {confetti.map((c) => (
            <div
              key={c.id}
              className="absolute pointer-events-none rounded-sm border border-[#333333]"
              style={{
                left: `${(c.x / 400) * 100}%`,
                top: `${(c.y / 400) * 100}%`,
                width: c.size,
                height: c.size,
                backgroundColor: c.color,
                transform: `rotate(${c.rotation}deg)`,
                opacity: 0.85,
              }}
            />
          ))}
        </div>
      </div>

      {/* Slide Navigator A-Z Selectors */}
      <div className="flex items-center justify-between gap-2 max-w-sm mx-auto w-full z-10 bg-white p-2 rounded-2xl border-4 border-[#333333] shadow-[3px_3px_0px_0px_rgba(51,51,51,1)]">
        <button
          onClick={handlePrev}
          className="bg-white hover:bg-stone-50 border-2 border-[#333333] text-[#333333] p-2.5 rounded-xl transition"
        >
          <ArrowLeft size={16} className="stroke-[3]" />
        </button>

        <div className="flex-1 overflow-x-auto scrollbar-none flex items-center gap-2 px-1 max-w-[170px] select-none text-stone-300">
          {alphabetData.slice(Math.max(0, currentLetterIdx - 1), currentLetterIdx + 2).map((item) => {
            const isCurrent = item.letter === letter;
            return (
              <span
                key={item.letter}
                onClick={() => {
                  const foundIdx = alphabetData.findIndex(a => a.letter === item.letter);
                  if (foundIdx !== -1) setCurrentLetterIdx(foundIdx);
                }}
                className={`cursor-pointer font-black text-center rounded-lg w-9 py-1 text-sm border-2 border-[#333333] shrink-0 transition-all ${
                  isCurrent 
                    ? 'bg-[#FFCF40] text-[#333333] scale-110 shadow-sm' 
                    : 'bg-white text-[#333333]/80'
                }`}
              >
                {item.letter}
              </span>
            );
          })}
        </div>

        <button
          onClick={handleNext}
          className="bg-white hover:bg-stone-50 border-2 border-[#333333] text-[#333333] p-2.5 rounded-xl transition"
        >
          <ArrowRight size={16} className="stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
