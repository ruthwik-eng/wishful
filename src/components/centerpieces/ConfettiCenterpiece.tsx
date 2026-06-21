import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface ConfettiCenterpieceProps {
  recipientName: string;
  headline: string;
  subtext: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
  primaryColor: string;
  accentColor: string;
}

interface BalloonData {
  id: number;
  x: number; // offset from center
  y: number;
  scale: number;
  color: string;
  delay: number;
  duration: number;
  swayDistance: number;
  scatterX: number;
  scatterY: number;
  scatterRotate: number;
}

export default function ConfettiCenterpiece({
  recipientName,
  headline,
  subtext,
  triggerConfetti,
  primaryColor,
  accentColor,
}: ConfettiCenterpieceProps) {
  const [isCelebrated, setIsCelebrated] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [balloons, setBalloons] = useState<BalloonData[]>([]);
  const [interactionCount, setInteractionCount] = useState(0);

  // Generate balloon configurations
  useEffect(() => {
    const list = [
      { id: 1, x: -50, y: -20, scale: 1.1, color: primaryColor, swayDistance: 15, scatterX: -120, scatterY: -150, scatterRotate: -30 },
      { id: 2, x: 50, y: -10, scale: 0.95, color: accentColor, swayDistance: -12, scatterX: 130, scatterY: -130, scatterRotate: 25 },
      { id: 3, x: -10, y: 15, scale: 1.05, color: '#f43f5e', swayDistance: 10, scatterX: -30, scatterY: -220, scatterRotate: -10 },
      { id: 4, x: -75, y: 40, scale: 0.85, color: '#10b981', swayDistance: -18, scatterX: -180, scatterY: -80, scatterRotate: -45 },
      { id: 5, x: 65, y: 35, scale: 0.9, color: '#a855f7', swayDistance: 16, scatterX: 170, scatterY: -90, scatterRotate: 40 },
      { id: 6, x: 5, y: -65, scale: 1.15, color: '#0ea5e9', swayDistance: -8, scatterX: 0, scatterY: -250, scatterRotate: 5 },
    ];

    const generated = list.map((b) => ({
      ...b,
      delay: Math.random() * 0.8,
      duration: 3 + Math.random() * 2,
    }));

    setBalloons(generated);
  }, [interactionCount, primaryColor, accentColor]);

  const handleInteract = () => {
    if (isCelebrated) return;
    setIsCelebrated(true);

    // Initial burst
    setTimeout(() => {
      triggerConfetti('explosion');
    }, 400);

    // Follow up chimes
    setTimeout(() => {
      triggerConfetti('fountain');
      setShowOverlay(true);
    }, 900);

    // Side burst
    setTimeout(() => {
      triggerConfetti('side');
    }, 1400);

    // Auto-scroll to memories after 2.5s
    setTimeout(() => {
      setShowOverlay(false);
      const gallery = document.getElementById('memories-gallery');
      if (gallery) {
        gallery.scrollIntoView({ behavior: 'smooth' });
      }
    }, 2800);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsCelebrated(false);
    setShowOverlay(false);
    setInteractionCount((prev) => prev + 1);
  };

  const displayName = recipientName.trim() ? recipientName : 'Special Someone';

  return (
    <div
      onClick={handleInteract}
      className={`relative w-full h-[50vh] sm:h-[60vh] rounded-[32px] overflow-hidden bg-gradient-to-b from-rose-50/20 via-pink-50/10 to-amber-50/5 border border-pink-100/50 shadow-inner flex flex-col items-center justify-between p-6 select-none ${
        isCelebrated ? 'cursor-default' : 'cursor-pointer hover:shadow-lg transition-all duration-300'
      }`}
    >
      {/* Occasion Label */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <span
          className="inline-block px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] rounded-full"
          style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
        >
          Special Celebration 🎉
        </span>
      </div>

      {/* Headings */}
      <div className="w-full text-center mt-6 z-10 px-4">
        <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-800 leading-tight uppercase tracking-tight">
          {isCelebrated ? headline : `Congratulations, ${displayName}!`}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-400 font-sans font-medium mt-1">
          {isCelebrated ? '✨ Let the celebrations begin! ✨' : subtext}
        </p>
      </div>

      {/* Balloon Canvas */}
      <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
        {/* Glow rings in background */}
        <AnimatePresence>
          {isCelebrated && (
            <motion.div
              className="absolute w-40 h-40 rounded-full border-4 border-dashed opacity-25 pointer-events-none"
              style={{ borderColor: primaryColor }}
              initial={{ scale: 0.5, rotate: 0 }}
              animate={{ scale: 1.8, rotate: 180 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>

        <div className="relative w-64 h-64 flex items-center justify-center">
          {balloons.map((b) => (
            <motion.div
              key={b.id}
              className="absolute origin-bottom"
              style={{
                x: b.x,
                y: b.y,
              }}
              initial={{ scale: 0 }}
              animate={
                isCelebrated
                  ? {
                      x: b.scatterX,
                      y: b.scatterY,
                      scale: b.scale * 1.3,
                      rotate: b.scatterRotate,
                      opacity: [1, 1, 0],
                      transition: { duration: 1.2, ease: 'easeOut' },
                    }
                  : {
                      scale: b.scale,
                      y: [b.y, b.y - 12, b.y],
                      x: [b.x, b.x + b.swayDistance, b.x],
                      transition: {
                        y: {
                          repeat: Infinity,
                          duration: b.duration,
                          delay: b.delay,
                          ease: 'easeInOut',
                        },
                        x: {
                          repeat: Infinity,
                          duration: b.duration * 1.5,
                          delay: b.delay,
                          ease: 'easeInOut',
                        },
                      },
                    }
              }
            >
              {/* Balloon Graphic */}
              <svg viewBox="0 0 100 120" className="w-20 h-24 overflow-visible drop-shadow-[0_8px_10px_rgba(0,0,0,0.06)]">
                <defs>
                  <radialGradient id={`balloon-grad-${b.id}`} cx="35%" cy="30%" r="60%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
                    <stop offset="35%" stopColor={b.color} />
                    <stop offset="100%" stopColor={b.color} style={{ filter: 'brightness(0.6)' }} />
                  </radialGradient>
                </defs>

                {/* Balloon string sway */}
                <motion.path
                  d="M50 85 Q45 105 52 120"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  animate={
                    isCelebrated
                      ? { d: 'M50 85 Q45 105 52 120' }
                      : {
                          d: [
                            'M50 85 Q40 105 50 120',
                            'M50 85 Q50 105 45 120',
                            'M50 85 Q40 105 50 120',
                          ],
                        }
                  }
                  transition={{
                    repeat: Infinity,
                    duration: b.duration * 1.2,
                    ease: 'easeInOut',
                  }}
                />

                {/* Main balloon body */}
                <ellipse cx="50" cy="50" rx="35" ry="42" fill={`url(#balloon-grad-${b.id})`} />

                {/* Balloon knot */}
                <polygon points="45,90 55,90 50,83" fill={b.color} style={{ filter: 'brightness(0.7)' }} />
              </svg>
            </motion.div>
          ))}

          {/* Balloon central tap hint */}
          {!isCelebrated && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <motion.div
                className="rounded-full px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-100 shadow-sm text-xs font-semibold text-slate-500 uppercase tracking-wider"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              >
                🎈 Tap to Celebrate
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="w-full flex justify-center mt-4 z-10">
        {isCelebrated && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black uppercase tracking-wider rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <RotateCcw size={12} />
            Replay Scatter 🎉
          </button>
        )}
      </div>

      {/* Celebration overlay */}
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
              <Sparkles className="h-10 w-10 text-amber-400 animate-pulse" />
            </motion.div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2 uppercase tracking-tight">
              Cheers To You! 🎉
            </h3>
            <p className="text-xs sm:text-sm text-pink-100 font-sans max-w-sm px-4 leading-relaxed">
              Every beautiful milestone is worth pausing, celebrating, and wrapping in love. Sending you the warmest wishes!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
