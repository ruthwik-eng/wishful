import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface FlowersCenterpieceProps {
  recipientName: string;
  headline: string;
  subtext: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
  primaryColor: string;
  accentColor: string;
}

interface PetalConfetti {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  delay: number;
}

export default function FlowersCenterpiece({
  recipientName,
  headline,
  subtext,
  triggerConfetti,
  primaryColor,
  accentColor,
}: FlowersCenterpieceProps) {
  const [isBloomed, setIsBloomed] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [fallingPetals, setFallingPetals] = useState<PetalConfetti[]>([]);
  const [interactionCount, setInteractionCount] = useState(0);

  // Define petal positions (6 petals around the center)
  const petals = [
    { angle: 0, rx: 20, ry: 45, cx: 100, cy: 65, origin: '100px 100px' },
    { angle: 60, rx: 20, ry: 45, cx: 130, cy: 82.5, origin: '100px 100px' },
    { angle: 120, rx: 20, ry: 45, cx: 130, cy: 117.5, origin: '100px 100px' },
    { angle: 180, rx: 20, ry: 45, cx: 100, cy: 135, origin: '100px 100px' },
    { angle: 240, rx: 20, ry: 45, cx: 70, cy: 117.5, origin: '100px 100px' },
    { angle: 300, rx: 20, ry: 45, cx: 70, cy: 82.5, origin: '100px 100px' },
  ];

  useEffect(() => {
    if (!isBloomed) {
      setFallingPetals([]);
      return;
    }

    // Generate falling petal particles
    const particles: PetalConfetti[] = [];
    for (let i = 0; i < 15; i++) {
      particles.push({
        id: i,
        x: 10 + Math.random() * 80, // % width
        y: -20,
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.7,
        delay: 0.6 + Math.random() * 1.5,
      });
    }
    setFallingPetals(particles);
  }, [isBloomed, interactionCount]);

  const handleInteract = () => {
    if (isBloomed) return;
    setIsBloomed(true);

    // Trigger confetti slightly after bloom finishes
    setTimeout(() => {
      triggerConfetti('fountain');
    }, 850);

    setTimeout(() => {
      triggerConfetti('side');
      setShowOverlay(true);
    }, 1200);

    // Auto-scroll to Memories after 2.5s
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
    setIsBloomed(false);
    setShowOverlay(false);
    setInteractionCount((prev) => prev + 1);
  };

  const displayName = recipientName.trim() ? recipientName : 'Special Someone';

  return (
    <div
      onClick={handleInteract}
      className={`relative w-full h-[50vh] sm:h-[60vh] rounded-[32px] overflow-hidden bg-gradient-to-b from-rose-50/20 via-pink-50/10 to-amber-50/5 border border-pink-100/50 shadow-inner flex flex-col items-center justify-between p-6 select-none ${
        isBloomed ? 'cursor-default' : 'cursor-pointer hover:shadow-lg transition-all duration-300'
      }`}
    >
      {/* Occasion indicator */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <span
          className="inline-block px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] rounded-full"
          style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
        >
          Mother's Day Wish 🌸
        </span>
      </div>

      {/* Headline & Subtext */}
      <div className="w-full text-center mt-6 z-10 px-4">
        <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-800 leading-tight uppercase tracking-tight">
          {isBloomed ? headline : `Happy Mother's Day, ${displayName}!`}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-400 font-sans font-medium mt-1">
          {isBloomed ? '🌸 A beautiful bloom for a beautiful soul 🌸' : subtext}
        </p>
      </div>

      {/* Flower canvas */}
      <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
        {/* Falling petal particles */}
        <AnimatePresence>
          {isBloomed &&
            fallingPetals.map((p) => (
              <motion.svg
                key={p.id}
                viewBox="0 0 20 20"
                className="absolute top-0 w-4 h-4 pointer-events-none"
                style={{
                  left: `${p.x}%`,
                  fill: primaryColor,
                  opacity: 0.7,
                }}
                initial={{ y: -20, x: 0, rotate: p.rotation, scale: p.scale }}
                animate={{
                  y: 400,
                  x: [0, 30, -30, 0],
                  rotate: p.rotation + 360,
                  opacity: [0.7, 0.7, 0],
                }}
                transition={{
                  duration: 4 + Math.random() * 2,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
              >
                <ellipse cx="10" cy="10" rx="4" ry="8" />
              </motion.svg>
            ))}
        </AnimatePresence>

        {/* The main Flower SVG */}
        <svg viewBox="0 0 200 200" className="w-64 h-64 drop-shadow-[0_10px_15px_rgba(0,0,0,0.06)] overflow-visible">
          {/* Stem & Leaves */}
          <motion.g
            animate={
              isBloomed
                ? { rotate: 0 }
                : {
                    rotate: [-1.5, 1.5, -1.5],
                    transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
                  }
            }
            style={{ transformOrigin: '100px 180px' }}
          >
            {/* Stem */}
            <path d="M100 100 Q105 140 100 180" fill="none" stroke={accentColor} strokeWidth="6" strokeLinecap="round" />

            {/* Left Leaf */}
            <motion.path
              d="M98 140 C80 135 75 125 70 120 C75 130 90 142 98 142"
              fill={accentColor}
              stroke={accentColor}
              strokeWidth="2"
              strokeLinejoin="round"
              initial={{ scale: 0.5, opacity: 0.5 }}
              animate={isBloomed ? { scale: 1.1, opacity: 1 } : { scale: 1, opacity: 0.9 }}
              transition={{ duration: 0.5 }}
              style={{ transformOrigin: '98px 140px' }}
            />

            {/* Right Leaf */}
            <motion.path
              d="M102 150 C120 145 125 135 130 130 C125 140 110 152 102 152"
              fill={accentColor}
              stroke={accentColor}
              strokeWidth="2"
              strokeLinejoin="round"
              initial={{ scale: 0.5, opacity: 0.5 }}
              animate={isBloomed ? { scale: 1.1, opacity: 1 } : { scale: 1, opacity: 0.9 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              style={{ transformOrigin: '102px 150px' }}
            />
          </motion.g>

          {/* Petals Group */}
          <g>
            {petals.map((petal, index) => (
              <motion.ellipse
                key={index}
                cx={petal.cx}
                cy={petal.cy}
                rx={petal.rx}
                ry={petal.ry}
                style={{
                  transformOrigin: petal.origin,
                  fill: primaryColor,
                  opacity: 0.9 - index * 0.04, // slight hue/shade variance
                }}
                initial={{ scale: 0.1, rotate: petal.angle + (isBloomed ? 0 : -30) }}
                animate={
                  isBloomed
                    ? { scale: 1, rotate: petal.angle }
                    : { scale: 0.35, rotate: petal.angle - 15 }
                }
                transition={{
                  type: 'spring',
                  stiffness: isBloomed ? 80 : 120,
                  damping: 10,
                  delay: isBloomed ? index * 0.08 : (5 - index) * 0.05,
                }}
              />
            ))}
          </g>

          {/* Flower Center (Warm Glowing Pistil) */}
          <motion.circle
            cx="100"
            cy="100"
            r="16"
            fill="url(#flowerCenterGrad)"
            initial={{ scale: 0.6 }}
            animate={isBloomed ? { scale: 1.25 } : { scale: 0.85 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />

          {/* Definitions for Gradients */}
          <defs>
            <radialGradient id="flowerCenterGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF9E6" />
              <stop offset="60%" stopColor="#FFD54F" />
              <stop offset="100%" stopColor="#FFB300" />
            </radialGradient>
          </defs>
        </svg>

        {/* Tap guide overlay */}
        {!isBloomed && (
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
              🌸 Tap to Bloom
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <div className="w-full flex justify-center mt-4 z-10">
        {isBloomed && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black uppercase tracking-wider rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <RotateCcw size={12} />
            Replay Bloom 🌸
          </button>
        )}
      </div>

      {/* Bloom Overlay */}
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
              <Sparkles className="h-10 w-10" style={{ color: '#FFD54F' }} />
            </motion.div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2 uppercase tracking-tight">
              A Mother's Love Blooms Forever 🌸
            </h3>
            <p className="text-xs sm:text-sm text-pink-100 font-sans max-w-sm px-4 leading-relaxed">
              Wishing you a day as bright, warm, and beautiful as the love you shower upon everyone around you.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
