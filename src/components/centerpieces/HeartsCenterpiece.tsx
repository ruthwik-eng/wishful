import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface HeartsCenterpieceProps {
  recipientName: string;
  headline: string;
  subtext: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
  primaryColor: string;
  accentColor: string;
}

interface FloatingHeart {
  id: number;
  x: number; // percentage width
  size: number;
  delay: number;
  duration: number;
  swayAmplitude: number;
}

export default function HeartsCenterpiece({
  recipientName,
  headline,
  subtext,
  triggerConfetti,
  primaryColor,
  accentColor,
}: HeartsCenterpieceProps) {
  const [isMerged, setIsMerged] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [interactionCount, setInteractionCount] = useState(0);

  // Generate floating hearts configuration on mount/reset
  useEffect(() => {
    const generated: FloatingHeart[] = [];
    for (let i = 0; i < 12; i++) {
      generated.push({
        id: i,
        x: 10 + Math.random() * 80, // 10% to 90%
        size: 15 + Math.random() * 30, // 15px to 45px
        delay: Math.random() * 3,
        duration: 4 + Math.random() * 4,
        swayAmplitude: 15 + Math.random() * 25,
      });
    }
    setHearts(generated);
  }, [interactionCount]);

  const handleInteract = () => {
    if (isMerged) return;
    setIsMerged(true);

    // Trigger immediate confetti burst
    setTimeout(() => {
      triggerConfetti('explosion');
      setShowOverlay(true);
    }, 800);

    // Side burst slightly after
    setTimeout(() => {
      triggerConfetti('side');
    }, 1200);

    // Auto-scroll to Memories Gallery polaroid block after 2.5s
    setTimeout(() => {
      setShowOverlay(false);
      const gallery = document.getElementById('memories-gallery');
      if (gallery) {
        gallery.scrollIntoView({ behavior: 'smooth' });
      }
    }, 2800);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering main click
    setIsMerged(false);
    setShowOverlay(false);
    setInteractionCount((prev) => prev + 1);
  };

  const displayName = recipientName.trim() ? recipientName : 'Special Someone';

  return (
    <div
      onClick={handleInteract}
      className={`relative w-full h-[50vh] sm:h-[60vh] rounded-[32px] overflow-hidden bg-gradient-to-b from-rose-50/20 via-pink-50/10 to-amber-50/5 border border-pink-100/50 shadow-inner flex flex-col items-center justify-between p-6 select-none ${
        isMerged ? 'cursor-default' : 'cursor-pointer hover:shadow-lg transition-all duration-300'
      }`}
    >
      {/* Occasion indicator */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <span
          className="inline-block px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] rounded-full"
          style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
        >
          Anniversary Celebration 💍
        </span>
      </div>

      {/* Dynamic titles */}
      <div className="w-full text-center mt-6 z-10 px-4">
        <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-800 leading-tight uppercase tracking-tight">
          {isMerged ? headline : `Happy Anniversary, ${displayName}!`}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-400 font-sans font-medium mt-1">
          {isMerged ? '✨ Sending you endless love and happiness ✨' : subtext}
        </p>
      </div>

      {/* Animation Area */}
      <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence>
          {!isMerged ? (
            // Floating hearts stage
            <div className="absolute inset-0">
              {hearts.map((h) => (
                <motion.svg
                  key={h.id}
                  viewBox="0 0 24 24"
                  className="absolute bottom-0"
                  style={{
                    left: `${h.x}%`,
                    width: h.size,
                    height: h.size,
                    fill: primaryColor,
                    opacity: 0.7,
                  }}
                  initial={{ y: 50, x: 0, opacity: 0, scale: 0.6 }}
                  animate={{
                    y: -400,
                    x: [0, h.swayAmplitude, -h.swayAmplitude, 0],
                    opacity: [0, 0.8, 0.8, 0],
                    scale: 1,
                  }}
                  transition={{
                    duration: h.duration,
                    delay: h.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    x: {
                      repeat: Infinity,
                      duration: h.duration / 2,
                      ease: 'easeInOut',
                    },
                  }}
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </motion.svg>
              ))}

              {/* Central hint pulse */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <motion.div
                  className="rounded-full px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-100 shadow-sm text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                >
                  ❤️ Tap to Celebrate
                </motion.div>
              </motion.div>
            </div>
          ) : (
            // Merged heart stage
            <div className="relative flex items-center justify-center w-64 h-64">
              {/* Interlocking rings behind */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
                animate={{ opacity: 0.4, scale: 1.1, rotate: 15 }}
                transition={{ duration: 0.8, delay: 0.2, type: 'spring' }}
              >
                <svg viewBox="0 0 100 60" className="w-48 h-32" fill="none" stroke={accentColor} strokeWidth="3">
                  {/* Left ring */}
                  <circle cx="35" cy="30" r="20" />
                  {/* Right ring */}
                  <circle cx="65" cy="30" r="20" />
                </svg>
              </motion.div>

              {/* Converging hearts animation */}
              <motion.svg
                viewBox="0 0 24 24"
                className="w-40 h-40 filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.1)]"
                style={{ fill: primaryColor }}
                initial={{ scale: 0, rotate: -180, opacity: 0 }}
                animate={{
                  scale: [0, 1.2, 1],
                  rotate: [180, -10, 0],
                  opacity: 1,
                }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </motion.svg>

              {/* Pulsing/glow ring */}
              <motion.div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ border: `2px solid ${primaryColor}` }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0, 0.4, 0], scale: [0.8, 1.4, 1.6] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              />

              {/* Small sparkles around the large heart */}
              <motion.div
                className="absolute -top-4 left-6"
                animate={{ y: [-2, 2, -2], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Sparkles size={16} style={{ color: accentColor }} />
              </motion.div>
              <motion.div
                className="absolute -bottom-2 right-8"
                animate={{ y: [2, -2, 2], opacity: [0.3, 0.8, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.8, delay: 0.3 }}
              >
                <Sparkles size={20} style={{ color: accentColor }} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Control bar */}
      <div className="w-full flex justify-center mt-4 z-10">
        {isMerged && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black uppercase tracking-wider rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <RotateCcw size={12} />
            Replay Animation 💍
          </button>
        )}
      </div>

      {/* Overlay when merged */}
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="rounded-full p-4 mb-4 shadow-lg"
              style={{ backgroundColor: `${primaryColor}20` }}
              initial={{ scale: 0.5, y: 20 }}
              animate={{ scale: 1.0, y: 0 }}
              transition={{ type: 'spring', damping: 15 }}
            >
              <svg viewBox="0 0 24 24" className="w-10 h-10" style={{ fill: primaryColor }}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2 uppercase tracking-tight">
              Happy Anniversary! ❤️
            </h3>
            <p className="text-xs sm:text-sm text-pink-100 font-sans max-w-sm px-4 leading-relaxed">
              May your love story continue to be written with joy, laughter, and beautiful memories!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
