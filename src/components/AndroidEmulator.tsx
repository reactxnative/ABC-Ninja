import React, { useState, useEffect } from 'react';
import { Play, Volume2, VolumeX, Maximize2, Minimize2, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AndroidEmulatorProps {
  children: React.ReactNode;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
}

export default function AndroidEmulator({ children, soundEnabled, setSoundEnabled }: AndroidEmulatorProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState('12:00');
  const [batteryLevel, setBatteryLevel] = useState(100);

  // Set up clock time and mock battery
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Simple cherry blossom particles decoration
  const [sakuraPetals, setSakuraPetals] = useState<{ id: number; x: number; y: number; delay: number; duration: number; size: number }[]>([]);
  useEffect(() => {
    const petals = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage x
      y: -10 - Math.random() * 20, // percentage start y
      delay: Math.random() * 10,
      duration: 8 + Math.random() * 12,
      size: 10 + Math.random() * 15,
    }));
    setSakuraPetals(petals);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#FFCF40] flex flex-col items-center justify-center font-sans p-2">
      {/* Dynamic Pop-Art Sparkles / Confetti Dots Background Decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        {sakuraPetals.map(petal => (
          <motion.div
            key={petal.id}
            className="absolute opacity-40 animate-pulse"
            style={{
              left: `${petal.x}%`,
              width: petal.size,
              height: petal.size,
              backgroundColor: petal.id % 3 === 0 ? '#FF6B6B' : petal.id % 3 === 1 ? '#4ECDC4' : '#ffffff',
              borderRadius: petal.id % 2 === 0 ? '50%' : '6px',
              border: '3px solid #333333'
            }}
            animate={{
              y: ['0vh', '110vh'],
              rotate: [0, 360],
            }}
            transition={{
              duration: petal.duration - 2,
              repeat: Infinity,
              delay: petal.delay,
              ease: 'linear',
            }}
          />
        ))}

        {/* Thick Comic Book Stripe rails */}
        <div className="hidden lg:block absolute left-8 top-0 bottom-0 w-3 bg-[#FF6B6B] border-l-4 border-r-4 border-[#333333] opacity-80" />
        <div className="hidden lg:block absolute right-8 top-0 bottom-0 w-3 bg-[#4ECDC4] border-l-4 border-r-4 border-[#333333] opacity-80" />
      </div>

      {/* Pop Art Clouds */}
      <div className="absolute top-12 left-1/4 w-80 h-16 bg-white/20 blur-2xl pointer-events-none rounded-full" />
      
      {/* Header Panel with Control Bar - comic styled */}
      <header className="z-10 w-full max-w-md px-4 py-3 flex items-center justify-between bg-white rounded-2xl border-4 border-[#333333] shadow-[4px_4px_0px_0px_rgba(51,51,51,1)] mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#FF6B6B] text-white font-black px-3 py-1.5 rounded-xl text-sm border-2 border-[#333333] shadow-sm uppercase tracking-wider flex items-center gap-1">
            <span>🥷</span> ABC Ninja
          </div>
          <span className="hidden sm:inline-block text-[10px] text-[#333333]/80 font-black tracking-wider">
            PRESCHOOL PRO
          </span>
        </div>

        {/* Global Sound and Sizing controllers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl transition-all duration-200 border-2 border-[#333333] active:translate-y-0.5 ${
              soundEnabled 
                ? 'bg-[#4ECDC4] text-white font-bold' 
                : 'bg-zinc-200 text-zinc-500'
            }`}
            title={soundEnabled ? 'Disable Sounds' : 'Enable Sounds'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-white text-[#333333] border-2 border-[#333333] active:translate-y-0.5 transition-all duration-200 flex items-center justify-center"
            title={isFullscreen ? 'Show Android Mock Frame' : 'Go Full Screen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="z-10 flex-1 w-full max-w-5xl flex items-center justify-center py-2">
        {isFullscreen ? (
          /* Fullscreen Canvas View (No Device frame styling, expands maximum) */
          <div className="relative w-full h-[85vh] max-h-[720px] rounded-3xl overflow-hidden border-4 border-[#333333] shadow-[8px_8px_0px_0px_rgba(51,51,51,1)] bg-zinc-950">
            {children}
          </div>
        ) : (
          /* Mock Android Hardware Device Bezel Layer with Pop Art elements */
          <div className="relative w-full max-w-[395px] aspect-[9/18.5] bg-white rounded-[50px] p-2.5 shadow-[12px_12px_0px_0px_rgba(51,51,51,1)] border-4 border-[#333333] flex flex-col justify-between">
            
            {/* Top Ear Speaker notch area */}
            <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-28 h-5 bg-[#333333] rounded-full flex items-center justify-center z-40">
              <div className="w-8 h-1 bg-zinc-400 rounded-full mr-2" />
              <div className="w-2 h-2 bg-zinc-500 rounded-full" />
            </div>

            {/* Simulated Glass Screen Base (Holds Android Sandbox Content) */}
            <div className="relative flex-1 w-full h-full bg-zinc-950 rounded-[36px] overflow-hidden border-2 border-[#333333] flex flex-col justify-between shadow-inner">
              
              {/* Android top Status Bar overlay */}
              <div className="w-full h-7 px-6 bg-[#333333] flex items-center justify-between text-[11px] font-mono font-extrabold text-white select-none z-30">
                <div className="flex items-center gap-1">
                  <span>{currentTime}</span>
                </div>
                {/* Center camera notch spacing */}
                <div className="w-20" />
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400">📶</span>
                  <span>{batteryLevel}%</span>
                  <div className="w-5 h-2.5 border border-white rounded-sm p-[1px] flex items-center">
                    <div className="h-full bg-[#4ECDC4] rounded-2xs" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>

              {/* Application Screen Container */}
              <div className="flex-1 w-full bg-emerald-950 relative overflow-hidden flex flex-col">
                {children}
              </div>

              {/* Android soft-button Navigation Bar */}
              <div className="w-full h-8 bg-[#333333] flex items-center justify-around select-none z-30 border-t border-black/40">
                <div className="w-3.5 h-3.5 border-2 border-white rounded-sm transform rotate-45" />
                <div className="w-3.5 h-3.5 border-2 border-white rounded-full" />
                <div className="w-0 h-0 border-t-[7px] border-t-transparent border-r-[9px] border-r-white border-b-[7px] border-b-transparent" />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Underbar Tips for Preschoolers */}
      <footer className="z-10 text-center text-xs text-[#333333] max-w-xs px-6 py-1 select-none flex flex-col items-center gap-1 bg-white/90 backdrop-blur rounded-xl border-2 border-[#333333] shadow-[3px_3px_0px_0px_rgba(51,51,51,1)] mt-3">
        <p className="font-extrabold text-[#FF6B6B] text-[10px] uppercase tracking-wider">
          👉 SWIPE TO CUT SLICE LETTERS! 👈
        </p>
      </footer>
    </div>
  );
}
