import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import { wordList, getAlphabetItem } from '../data/alphabetData';
import { speak, speakLetterAndWord, speakPraise } from '../utils/speech';
import { playSlice, playSuccess, playPop, playMistake } from '../utils/audio';
import { motion, AnimatePresence } from 'motion/react';
import { SliceableItem, TouchPoint, Particle } from '../types';

interface WordSpellGameProps {
  onBack: () => void;
  soundEnabled: boolean;
}

export default function WordSpellGame({ onBack, soundEnabled }: WordSpellGameProps) {
  const [currentWord, setCurrentWord] = useState('CAT');
  const [solvedLetters, setSolvedLetters] = useState<string[]>([]);
  const [balloons, setBalloons] = useState<SliceableItem[]>([]);
  const [trail, setTrail] = useState<TouchPoint[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [score, setScore] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isSlicingRef = useRef(false);

  // Restart spelling game with a new word
  const selectWordAndRestart = (wordInput?: string) => {
    let nextWord = wordInput || currentWord;
    if (!wordInput) {
      const remainingWords = wordList.filter(w => w !== currentWord);
      nextWord = remainingWords[Math.floor(Math.random() * remainingWords.length)] || 'CAT';
    }

    setCurrentWord(nextWord);
    setSolvedLetters([]);
    setBalloons([]);
    setIsCompleted(false);
    setParticles([]);

    // Speak word
    speak(`Let's spell the word ${nextWord}! Find the letters!`, 1.1, 1.3);

    if (soundEnabled) {
      playSuccess();
    }
  };

  useEffect(() => {
    selectWordAndRestart('CAT');
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Spawn balloons logic
  useEffect(() => {
    if (isCompleted) return;

    const interval = setInterval(() => {
      setBalloons((prev) => {
        if (prev.length >= 5) return prev; // Limit active letter balloons

        // Determine what letter to spawn (70% chance of being part of the word, 30% distractor)
        const nextRequiredIdx = solvedLetters.length;
        const targetLetter = currentWord[nextRequiredIdx];

        let letterToSpawn = '';
        if (Math.random() < 0.7 && targetLetter) {
          letterToSpawn = targetLetter;
        } else {
          // Spawn one of the other letters in the word OR a random letter
          const randomChoice = Math.random();
          if (randomChoice < 0.4) {
            letterToSpawn = currentWord[Math.floor(Math.random() * currentWord.length)];
          } else {
            const lettersPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            letterToSpawn = lettersPool[Math.floor(Math.random() * lettersPool.length)];
          }
        }

        const details = getAlphabetItem(letterToSpawn);

        const newBalloon: SliceableItem = {
          id: Math.random().toString(),
          letter: letterToSpawn,
          word: details.word,
          emoji: details.emoji,
          x: 50 + Math.random() * 250, // width limit 350
          y: 500, // spawn low
          vx: (Math.random() - 0.5) * 3,
          vy: -3.8 - Math.random() * 2.2, // upward force
          radius: 28,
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
    }, 1300);

    return () => clearInterval(interval);
  }, [currentWord, solvedLetters, isCompleted, soundEnabled]);

  // Main Canvas Loops (Renderer & physics updater)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localBalloons = [...balloons];
    let localParticles = [...particles];
    let localTrail = [...trail];

    // Read state from react refs/state instantly
    const loop = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Playful comic graph-paper background grid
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

      // PHYSICS UPDATES: BALLOONS
      localBalloons = localBalloons
        .map((b) => {
          if (!b.isSliced) {
            // Apply upward speed and gentle float drift sinusoidally
            const sineFactor = Math.sin(Date.now() / 300 + parseFloat(b.id)) * 0.4;
            const updatedX = Math.min(Math.max(b.radius, b.x + b.vx + sineFactor), canvas.width - b.radius);
            return {
              ...b,
              x: updatedX,
              y: b.y + b.vy,
              vy: b.y < 120 ? b.vy + 0.08 : b.vy // apply slow peak drag
            };
          } else {
            // Sliced falling separate fragments
            return {
              ...b,
              sliceProgress: Math.min(1, b.sliceProgress + 0.1),
              leftPieceX: b.leftPieceX - 1.8,
              leftPieceY: b.leftPieceY + 3.2,
              rightPieceX: b.rightPieceX + 1.8,
              rightPieceY: b.rightPieceY + 3.2
            };
          }
        })
        // Filter out items off active bounds
        .filter((b) => b.y > -100 && b.y < 650);

      // PARTICLE ENGINE
      localParticles = localParticles
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + (p.gravity || 0.15),
          alpha: p.alpha - p.decay,
        }))
        .filter((p) => p.alpha > 0);

      // RENDER ALL PARTICLES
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

      // RENDER BALLOONS OR FRAGMENTS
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

          // Gloss circle overlay
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(b.x - b.radius * 0.35, b.y - b.radius * 0.35, b.radius * 0.25, 0, Math.PI * 2);
          ctx.fill();

          // Cute balloon knot string base
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.lineTo(b.x - 2, b.y + b.radius + 12);
          ctx.stroke();

          // Letter in center using heavy display font
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#333333';
          ctx.lineWidth = 6;
          ctx.font = '900 28px "Space Grotesk", "Fredoka", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText(b.letter, b.x, b.y);
          ctx.fillText(b.letter, b.x, b.y);
        } else {
          // Draw left severed shard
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

          // Draw right severed shard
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

      // RENDER TRAIL (Glow sword Swipe trail!)
      localTrail = localTrail.filter((t) => Date.now() - t.time < 190);
      if (localTrail.length > 1) {
        ctx.save();
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#333333'; // thick black baseline
        ctx.beginPath();
        ctx.moveTo(localTrail[0].x, localTrail[0].y);
        for (let i = 1; i < localTrail.length; i++) {
          ctx.lineTo(localTrail[i].x, localTrail[i].y);
        }
        ctx.stroke();

        ctx.lineWidth = 5;
        ctx.strokeStyle = '#4ECDC4'; // vibrant fresh teal slash inner
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [balloons, particles, trail]);

  const triggerBubbleSplat = (x: number, y: number, color: string) => {
    const splashParts = Array.from({ length: 15 }).map(() => ({
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 2,
      color,
      size: 4 + Math.random() * 6,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.03,
      gravity: 0.18
    }));
    setParticles((prev) => [...prev, ...splashParts]);
  };

  const handlePointerStart = () => {
    isSlicingRef.current = true;
    setTrail([]);
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isSlicingRef.current || isCompleted) return;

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

    // canvas relative
    const lx = ((cx - rect.left) / rect.width) * canvas.width;
    const ly = ((cy - rect.top) / rect.height) * canvas.height;

    const newPt = { x: lx, y: ly, time: Date.now() };
    setTrail((prev) => [...prev, newPt]);

    // CHECK HIT INTERSECT WITH BALLOONS
    setBalloons((prev) =>
      prev.map((b) => {
        if (b.isSliced) return b;

        const distance = Math.hypot(lx - b.x, ly - b.y);
        if (distance <= b.radius + 12) {
          // SLICED LETTER BALLOON!
          if (soundEnabled) {
            playSlice();
          }
          triggerBubbleSplat(b.x, b.y, b.color);

          // Evaluate spelling condition
          const expectedLetter = currentWord[solvedLetters.length];
          const isCorrect = b.letter.toUpperCase() === expectedLetter;

          if (isCorrect) {
            const newSolved = [...solvedLetters, b.letter];
            setSolvedLetters(newSolved);
            setScore((s) => s + 10);
            speak(b.letter, 1.2, 1.4);

            // Did we complete the word?
            if (newSolved.length === currentWord.length) {
              setIsCompleted(true);
              setScore((s) => s + 50);
              setTimeout(() => {
                const details = getAlphabetItem(currentWord);
                speakLetterAndWord(currentWord, details.word);
                speakPraise();
                if (soundEnabled) {
                  playSuccess();
                }
              }, 400);
            }
          } else {
            // Sliced wrong letter! Buzzy sounds and shake feedback!
            if (soundEnabled) {
              playMistake();
            }
            speak('Uh oh! Find ' + expectedLetter, 1.1, 1.25);
          }

          // Return sliced segments representation
          return {
            ...b,
            isSliced: true,
            sliceAngle: (Math.random() - 0.5) * 0.8,
            leftPieceX: 0,
            leftPieceY: 0,
            rightPieceX: 0,
            rightPieceY: 0,
            isWrong: !isCorrect
          };
        }
        return b;
      })
    );
  };

  const handlePointerEnd = () => {
    isSlicingRef.current = false;
    setTrail([]);
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FFFDF6] text-[#333333] relative w-full h-full select-none overflow-hidden">
      {/* Header Controls */}
      <div className="px-4 py-3.5 bg-white border-b-4 border-[#333333] flex items-center justify-between z-20 shadow-sm">
        <button
          onClick={onBack}
          className="bg-white hover:bg-zinc-100 text-[#333333] p-2 rounded-xl border-2 border-[#333333] active:translate-y-0.5 transition-all shadow-sm"
        >
          <ArrowLeft size={16} className="stroke-[3]" />
        </button>

        <div className="text-center">
          <span className="text-[10px] uppercase font-black tracking-widest text-[#4ECDC4] block">
            SPELLING CRUSADE
          </span>
          <span className="text-base font-black text-[#333333] font-display">
            SCORE: <span className="bg-yellow-100 px-2.5 py-0.5 rounded-md border border-[#333333] ml-1">{score}</span>
          </span>
        </div>

        <button
          onClick={() => selectWordAndRestart()}
          className="bg-white hover:bg-stone-50 text-[#333333] font-black text-[10px] px-3 py-2 rounded-xl border-2 border-[#333333] active:translate-y-0.5 transition"
        >
          SKIP ➡️
        </button>
      </div>

      {/* TARGET SPELLING CARD */}
      <div className="mx-4 mt-3 bg-white border-4 border-[#333333] rounded-2xl p-3 flex flex-col items-center justify-center shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] z-10 text-center">
        {/* Emoji Icon representation of word */}
        <div className="text-4box text-4xl mb-1 filter drop-shadow">
          {getAlphabetItem(currentWord).emoji}
        </div>

        {/* Spelling letter slots */}
        <div className="flex gap-2">
          {currentWord.split('').map((char, index) => {
            const isSolved = index < solvedLetters.length;
            return (
              <motion.div
                key={index}
                animate={isSolved ? { scale: [1, 1.2, 1], y: [0, -3, 0] } : {}}
                className={`w-11 h-12 rounded-xl text-xl font-display font-black flex items-center justify-center border-2 border-[#333333] ${
                  isSolved
                    ? 'bg-[#FF6B6B] text-white shadow-sm'
                    : 'bg-stone-50 border-dashed text-stone-400'
                }`}
              >
                {isSolved ? char : '_'}
              </motion.div>
            );
          })}
        </div>
        <p className="text-[10px] text-[#FF6B6B] mt-1.5 font-black uppercase tracking-widest bg-rose-50 px-2 py-0.5 rounded border border-[#FF6B6B]/25">
          👉 CUT THE FLOATING LETTERS!
        </p>
      </div>

      {/* RENDERING CANVAS SCREEN */}
      <div className="flex-1 relative cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={350}
          height={380}
          onMouseDown={handlePointerStart}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerEnd}
          onMouseLeave={handlePointerEnd}
          onTouchStart={handlePointerStart}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerEnd}
          style={{ touchAction: 'none' }}
          className="absolute inset-0 w-full h-full block"
        />

        {/* CONGRATULATIONS INTERACTIVE OVERLAY MODAL */}
        <AnimatePresence>
          {isCompleted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#FFFDF6]/95 flex flex-col items-center justify-center z-30 p-6 select-none"
            >
              <div className="relative text-center bg-white border-4 border-[#333333] p-6 rounded-3xl shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] max-w-xs">
                {/* Floating illustrations */}
                <span className="text-[60px] animate-bounce block filter drop-shadow mb-1">
                  {getAlphabetItem(currentWord).emoji}
                </span>

                <motion.h2 
                  initial={{ scale: 0.5 }} 
                  animate={{ scale: 1.1 }}
                  className="text-3xl font-black text-[#333333] tracking-tighter uppercase font-display leading-none"
                >
                  {currentWord}!
                </motion.h2>

                <p className="text-[#4ECDC4] text-xs font-black tracking-widest uppercase mt-1">
                  🌟 spelling master 🌟
                </p>

                {/* Kids dynamic vocabulary details */}
                <div className="bg-amber-50 border-2 border-[#333333] py-2 px-3 rounded-2xl mt-4 mb-5 text-xs font-black text-[#333333]">
                  💡 {getAlphabetItem(currentWord).letter} is for <span className="text-[#FF6B6B]">{getAlphabetItem(currentWord).word}</span>!
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => selectWordAndRestart()}
                    className="bg-[#FFCF40] hover:bg-[#ffe172] text-[#333333] font-black border-2 border-[#333333] shadow-[3px_3px_0px_0px_rgba(51,51,51,1)] py-2.5 px-5 rounded-xl text-xs uppercase active:translate-y-0.5 flex items-center gap-1 transition"
                  >
                     Next Word ➡️
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
