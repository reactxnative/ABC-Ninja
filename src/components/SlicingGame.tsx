import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Volume2, Trophy, RefreshCcw, Star } from 'lucide-react';
import { alphabetData, getAlphabetItem } from '../data/alphabetData';
import { speak, speakLetterAndWord, speakPraise } from '../utils/speech';
import { playSlice, playSuccess, playPop, playMistake } from '../utils/audio';
import { motion, AnimatePresence } from 'motion/react';
import { SliceableItem, TouchPoint, Particle } from '../types';

interface SlicingGameProps {
  mode: 'CLASSIC' | 'AZ_ORDER';
  onBack: () => void;
  soundEnabled: boolean;
}

export default function SlicingGame({ mode, onBack, soundEnabled }: SlicingGameProps) {
  const [score, setScore] = useState(0);
  const [activeLetter, setActiveLetter] = useState<string | null>(null); // Last sliced letter for flash card
  const [activeWord, setActiveWord] = useState<string>('');
  const [activeEmoji, setActiveEmoji] = useState<string>('');
  const [activeColor, setActiveColor] = useState<string>('');

  // A-Z Mode tracking: must slice A, then B, then C...
  const [targetLetterIdx, setTargetLetterIdx] = useState(0); // A is 0, B is 1...
  
  const [balloons, setBalloons] = useState<SliceableItem[]>([]);
  const [trail, setTrail] = useState<TouchPoint[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isSlicingRef = useRef(false);

  // Initialize modes
  useEffect(() => {
    setScore(0);
    setTargetLetterIdx(0);
    setBalloons([]);
    setParticles([]);
    setIsGameOver(false);
    setActiveLetter(null);

    if (mode === 'AZ_ORDER') {
      speak("A to Z order mode! Slice letter A!", 1.1, 1.3);
    } else {
      speak("Classic mode! Let's slice some alphabets!", 1.1, 1.35);
    }

    return () => {
      if (animationFrameRef.current)cancelAnimationFrame(animationFrameRef.current);
    };
  }, [mode]);

  // Balloon Spawner
  useEffect(() => {
    if (isGameOver) return;

    const spawnInterval = setInterval(() => {
      setBalloons((prev) => {
        if (prev.length >= 6) return prev; // cap active items

        let letterToSpawn = '';
        if (mode === 'AZ_ORDER') {
          // 40% chance of spawning the actual target letter, remaining are distractors
          const correctLetter = alphabetData[targetLetterIdx]?.letter || 'A';
          if (Math.random() < 0.4) {
            letterToSpawn = correctLetter;
          } else {
            // Spawn random alphabetical neighbors or letters
            const lettersPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            letterToSpawn = lettersPool[Math.floor(Math.random() * lettersPool.length)];
          }
        } else {
          // Classic Mode: fully random letters
          const lettersPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
          letterToSpawn = lettersPool[Math.floor(Math.random() * lettersPool.length)];
        }

        const details = getAlphabetItem(letterToSpawn);

        const newBalloon: SliceableItem = {
          id: Math.random().toString(),
          letter: letterToSpawn,
          word: details.word,
          emoji: details.emoji,
          x: 40 + Math.random() * 260, // canvas width boundary 340
          y: 450, // low start
          vx: (Math.random() - 0.5) * 2.8,
          vy: -4.5 - Math.random() * 2.5, // flying velocity upward
          radius: 26,
          isSliced: false,
          sliceAngle: 0,
          sliceProgress: 0,
          leftPieceX: 0,
          leftPieceY: 0,
          rightPieceX: 0,
          rightPieceY: 0,
          color: details.color,
          createdAt: Date.now()
        };

        if (soundEnabled) {
          playPop();
        }

        return [...prev, newBalloon];
      });
    }, 1100);

    return () => clearInterval(spawnInterval);
  }, [targetLetterIdx, mode, isGameOver, soundEnabled]);

  // Core drawing and physics engine loops (triggered on state change of floating items)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localBalloons = [...balloons];
    let localParticles = [...particles];
    let localTrail = [...trail];

    const gameLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Playful comic graph-paper/pop art background grid
      ctx.fillStyle = '#FFFDF6'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(51, 51, 51, 0.08)';
      ctx.lineWidth = 2;
      for (let i = 40; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 40; j < canvas.height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // PHYSICS UPDATES
      localBalloons = localBalloons
        .map((b) => {
          if (!b.isSliced) {
            const drift = Math.sin(Date.now() / 400 + parseFloat(b.id)) * 0.35;
            const updatedX = Math.min(Math.max(b.radius, b.x + b.vx + drift), canvas.width - b.radius);
            return {
              ...b,
              x: updatedX,
              y: b.y + b.vy,
              vy: b.y < 120 ? b.vy + 0.12 : b.vy // realistic gravity slow down on high peaks
            };
          } else {
            // Sliced shards fly outwards
            return {
              ...b,
              sliceProgress: Math.min(1, b.sliceProgress + 0.1),
              leftPieceX: b.leftPieceX - 2.2,
              leftPieceY: b.leftPieceY + 3.8,
              rightPieceX: b.rightPieceX + 2.2,
              rightPieceY: b.rightPieceY + 3.8
            };
          }
        })
        .filter((b) => b.y > -80 && b.y < 600);

      // EXPLOSIVE SPARKLE PARTICLES
      localParticles = localParticles
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + (p.gravity || 0.16),
          alpha: p.alpha - p.decay
        }))
        .filter((p) => p.alpha > 0);

      // DRAW PARTICLES
      localParticles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // DRAW ITEMS (Uncut balloons or severed fragments)
      localBalloons.forEach((b) => {
        ctx.save();

        if (!b.isSliced) {
          // Outer cartoon balloon container with thick comic stroke
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Shiny cartoon gloss highlight
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(b.x - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.22, 0, Math.PI * 2);
          ctx.fill();

          // Small bow node knot at base
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.lineTo(b.x - 2, b.y + b.radius + 12);
          ctx.stroke();

          // Uppercase Character text printed (extremely bold Space Grotesk style)
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 6;
          ctx.font = '900 28px "Space Grotesk", "Fredoka", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText(b.letter, b.x, b.y);
          ctx.fillText(b.letter, b.x, b.y);
        } else {
          // Split-blade left fragment
          ctx.save();
          ctx.translate(b.x + b.leftPieceX, b.y + b.leftPieceY);
          ctx.rotate(-b.sliceAngle);

          ctx.beginPath();
          ctx.arc(0, 0, b.radius, Math.PI * 0.5, Math.PI * 1.5);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Left cut text
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 5;
          ctx.font = '900 28px "Space Grotesk", "Fredoka", sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.strokeText(b.letter, -2, 0);
          ctx.fillText(b.letter, -2, 0);
          ctx.restore();

          // Split-blade right fragment
          ctx.save();
          ctx.translate(b.x + b.rightPieceX, b.y + b.rightPieceY);
          ctx.rotate(b.sliceAngle);

          ctx.beginPath();
          ctx.arc(0, 0, b.radius, Math.PI * 1.5, Math.PI * 0.5);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Right cut text
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 5;
          ctx.font = '900 28px "Space Grotesk", "Fredoka", sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.strokeText(b.letter, 2, 0);
          ctx.fillText(b.letter, 2, 0);
          ctx.restore();
        }

        ctx.restore();
      });

      // DRAW MOUSE SWORD TRACK
      localTrail = localTrail.filter((t) => Date.now() - t.time < 180);
      if (localTrail.length > 1) {
        ctx.save();
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#333333'; // Deep thick stroke underlay
        ctx.beginPath();
        ctx.moveTo(localTrail[0].x, localTrail[0].y);
        for (let i = 1; i < localTrail.length; i++) {
          ctx.lineTo(localTrail[i].x, localTrail[i].y);
        }
        ctx.stroke();

        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FF6B6B'; // Vibrant inner coral streak
        ctx.stroke();
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current)cancelAnimationFrame(animationFrameRef.current);
    };
  }, [balloons, particles, trail]);

  const triggerSpat = (x: number, y: number, color: string) => {
    const fireworkParticles = Array.from({ length: 18 }).map(() => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 2,
      color,
      size: 3.5 + Math.random() * 5,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.025,
      gravity: 0.15
    }));
    setParticles((prev) => [...prev, ...fireworkParticles]);
  };

  const handleStartSlice = () => {
    isSlicingRef.current = true;
    setTrail([]);
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isSlicingRef.current || isGameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    let cx = 0;
    let cy = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else {
      cx = e.clientX;
      cy = e.clientY;
    }

    const lx = ((cx - rect.left) / rect.width) * canvas.width;
    const ly = ((cy - rect.top) / rect.height) * canvas.height;

    const newPt = { x: lx, y: ly, time: Date.now() };
    setTrail((prev) => [...prev, newPt]);

    // CHECK COLLISION WITH FLOATING BALLOONS
    setBalloons((prev) =>
      prev.map((b) => {
        if (b.isSliced) return b;

        const distance = Math.hypot(lx - b.x, ly - b.y);
        if (distance <= b.radius + 12) {
          // SLICED!
          if (soundEnabled) playSlice();
          triggerSpat(b.x, b.y, b.color);

          if (mode === 'AZ_ORDER') {
            const correctTargetLetter = alphabetData[targetLetterIdx].letter;
            const slicedLetter = b.letter.toUpperCase();

            if (slicedLetter === correctTargetLetter) {
              // Hurray! Progressive learning hit!
              setScore((s) => s + 10);
              const cardData = getAlphabetItem(slicedLetter);
              setActiveLetter(cardData.letter);
              setActiveWord(cardData.word);
              setActiveEmoji(cardData.emoji);
              setActiveColor(cardData.color);

              // Sound narration
              speakLetterAndWord(cardData.letter, cardData.word);

              if (targetLetterIdx >= 25) {
                // Sliced Zebra, you finished the alphabet run!
                setIsGameOver(true);
                setTimeout(() => {
                  speakPraise();
                  if (soundEnabled) playSuccess();
                }, 1000);
              } else {
                setTargetLetterIdx((idx) => idx + 1);
              }
            } else {
              // Sliced wrong letter in sequence! Give a kid-friendly prompt.
              if (soundEnabled) {
                playMistake();
              }
              const nextPromptChar = alphabetData[targetLetterIdx].letter;
              speak('Find letter ' + nextPromptChar, 1.1, 1.25);
            }
          } else {
            // Classic mode: any slice accumulates points and learns letters instantly!
            setScore((s) => s + 10);
            const cardData = getAlphabetItem(b.letter);
            setActiveLetter(cardData.letter);
            setActiveWord(cardData.word);
            setActiveEmoji(cardData.emoji);
            setActiveColor(cardData.color);

            speakLetterAndWord(cardData.letter, cardData.word);
          }

          return {
            ...b,
            isSliced: true,
            sliceAngle: (Math.random() - 0.5) * 0.8,
            leftPieceX: 0,
            leftPieceY: 0,
            rightPieceX: 0,
            rightPieceY: 0
          };
        }
        return b;
      })
    );
  };

  const handleEndSlice = () => {
    isSlicingRef.current = false;
    setTrail([]);
  };

  const handleResetGame = () => {
    setScore(0);
    setTargetLetterIdx(0);
    setBalloons([]);
    setParticles([]);
    setIsGameOver(false);
    setActiveLetter(null);
    speak(mode === 'AZ_ORDER' ? "Let's try again! Find letter A!" : "Classic mode restart!", 1.1, 1.3);
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FFFDF6] text-[#333333] relative w-full h-full select-none overflow-hidden">
      {/* Top Console */}
      <div className="px-4 py-3.5 bg-white border-b-4 border-[#333333] flex items-center justify-between z-20 shadow-sm">
        <button
          onClick={onBack}
          className="bg-white hover:bg-zinc-100 text-[#333333] p-2 rounded-xl border-2 border-[#333333] active:translate-y-0.5 transition-all shadow-sm"
        >
          <ArrowLeft size={16} className="stroke-[3]" />
        </button>

        <div className="text-center">
          <span className="text-[10px] uppercase font-black tracking-widest text-[#FF6B6B] block">
            {mode === 'AZ_ORDER' ? 'A-Z SEQUENCE RUN' : 'FREEPLAY BOARD'}
          </span>
          <span className="text-base font-black text-[#333333] font-display">
            SCORE: <span className="bg-yellow-100 px-2.5 py-0.5 rounded-md border border-[#333333] ml-1">{score}</span>
          </span>
        </div>

        <button
          onClick={handleResetGame}
          className="bg-[#4ECDC4] text-white p-2 rounded-xl border-2 border-[#333333] active:translate-y-0.5 transition-all"
          title="Reset Score"
        >
          <RefreshCcw size={14} className="stroke-[3]" />
        </button>
      </div>

      {/* TARGET PROGRESS CARD IN A-Z MODE */}
      {mode === 'AZ_ORDER' && !isGameOver && (
        <div className="mx-4 mt-3 bg-[#FFF9E6] border-4 border-[#333333] px-3 py-1.5 rounded-2xl flex items-center justify-between z-10 shadow-[3px_3px_0px_0px_rgba(51,51,51,1)]">
          <span className="text-xs text-[#333333] font-black flex items-center gap-1">
            <Star size={13} className="fill-[#FFCF40] text-[#333333] stroke-[2.5]" /> SLICE NEXT LETTER:
          </span>
          <motion.div
            key={targetLetterIdx}
            animate={{ scale: [1, 1.25, 1] }}
            className="w-10 h-10 rounded-xl bg-[#FF6B6B] text-white text-base font-black flex items-center justify-center border-2 border-[#333333] shadow"
          >
            {alphabetData[targetLetterIdx]?.letter}
          </motion.div>
        </div>
      )}

      {/* ACTIVE CANVAS MAIN INTERACTIVE VIEWPORT */}
      <div className="flex-1 relative cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={350}
          height={380}
          onMouseDown={handleStartSlice}
          onMouseMove={handlePointerMove}
          onMouseUp={handleEndSlice}
          onMouseLeave={handleEndSlice}
          onTouchStart={handleStartSlice}
          onTouchMove={handlePointerMove}
          onTouchEnd={handleEndSlice}
          style={{ touchAction: 'none' }}
          className="absolute inset-0 w-full h-full block"
        />

        {/* COMPLETED / GAME OVER SCREEN FOR A-Z ORDER */}
        <AnimatePresence>
          {isGameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#FFFDF6]/95 flex flex-col items-center justify-center z-30 p-6 select-none"
            >
              <div className="text-center max-w-xs bg-white border-4 border-[#333333] p-6 rounded-3xl shadow-[8px_8px_0px_0px_rgba(51,51,51,1)]">
                <Trophy size={60} className="mx-auto text-[#FFCF40] filter drop-shadow-[2px_2px_0px_rgba(51,51,51,1)] animate-bounce mb-3 stroke-[2.5]" />
                <h2 className="text-2xl font-black text-[#333333] tracking-tight uppercase leading-none font-display">
                  NINJA <span className="text-[#FF6B6B]">CHAMP!</span>
                </h2>
                <p className="text-[#333333]/80 text-xs font-black mt-2 p-3 bg-stone-100 rounded-2xl border-2 border-dashed border-[#333333]/30 leading-snug">
                  🌟 You mastered slicing the full A to Z sequence like a true ninja master! 🌟
                </p>

                <div className="flex gap-3 justify-center mt-5">
                  <button
                    onClick={handleResetGame}
                    className="bg-[#FFCF40] hover:bg-[#ffe172] text-[#333333] font-black border-2 border-[#333333] shadow-[3px_3px_0px_0px_rgba(51,51,51,1)] active:translate-y-0.5 py-2.5 px-5 rounded-xl text-xs uppercase transition duration-100"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={onBack}
                    className="bg-white hover:bg-stone-50 text-[#333333] font-black border-2 border-[#333333] py-2.5 px-4 rounded-xl text-xs"
                  >
                    Main Menu
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ATOM FLASH-CARD OVERLAY HUD (LEARN ON SUCCESS SLICE!) */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            className="absolute bottom-3 inset-x-3 bg-white border-4 border-[#333333] p-3 rounded-2xl flex items-center justify-between pointer-events-auto shadow-[6px_6px_0px_0px_rgba(51,51,51,1)] z-20"
          >
            <div className="flex items-center gap-3">
              {/* Dynamic colorful badge with bold outline */}
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center text-3xl font-black border-2 border-[#333333] shadow-sm text-white"
                style={{ backgroundColor: activeColor }}
              >
                {activeLetter}
              </div>
              
              <div>
                <span className="text-[9px] text-[#333333]/65 font-black uppercase tracking-wider block leading-none">
                  {activeLetter} IS FOR
                </span>
                <span className="text-lg font-black text-[#333333] uppercase tracking-wide font-display">
                  {activeWord}
                </span>
              </div>
            </div>

            {/* Giant emoji illustration */}
            <div className="flex items-center gap-2">
              <span className="text-4xl filter drop-shadow-[2px_2px_0px_rgba(0,0,0,0.15)]">{activeEmoji}</span>
              {/* Dismiss card */}
              <button
                onClick={() => setActiveLetter(null)}
                className="text-[#333333]/50 hover:text-black p-1 text-xs font-black bg-stone-100 hover:bg-stone-200 border-2 border-[#333333] rounded-md leading-none ml-1 w-6 h-6 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
