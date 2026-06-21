import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface BadgeCenterpieceProps {
  recipientName: string;
  headline: string;
  subtext: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
  primaryColor: string;
  accentColor: string;
}

export default function BadgeCenterpiece({
  recipientName,
  headline,
  subtext,
  triggerConfetti,
  primaryColor,
  accentColor,
}: BadgeCenterpieceProps) {
  const [isUnwrapped, setIsUnwrapped] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const handleInteract = () => {
    if (isUnwrapped) return;
    setIsUnwrapped(true);

    // Trigger confetti slightly after reveal
    setTimeout(() => {
      triggerConfetti('explosion');
    }, 600);

    setTimeout(() => {
      triggerConfetti('side');
      setShowOverlay(true);
    }, 1100);

    // Auto-scroll to Memories after 2.5s
    setTimeout(() => {
      setShowOverlay(false);
      const gallery = document.getElementById('memories-gallery');
      if (gallery) {
        gallery.scrollIntoView({ behavior: 'smooth' });
      }
    }, 2700);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsUnwrapped(false);
    setShowOverlay(false);
    setResetKey((prev) => prev + 1);
  };

  const displayName = recipientName.trim() ? recipientName : 'Special Someone';

  return (
    <div
      onClick={handleInteract}
      className={`relative w-full h-[50vh] sm:h-[60vh] rounded-[32px] overflow-hidden bg-gradient-to-b from-rose-50/20 via-pink-50/10 to-amber-50/5 border border-pink-100/50 shadow-inner flex flex-col items-center justify-between p-6 select-none ${
        isUnwrapped ? 'cursor-default' : 'cursor-pointer hover:shadow-lg transition-all duration-300'
      }`}
    >
      {/* Occasion indicator */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <span
          className="inline-block px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] rounded-full"
          style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
        >
          Father's Day Award 🏆
        </span>
      </div>

      {/* Title block */}
      <div className="w-full text-center mt-6 z-10 px-4">
        <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-800 leading-tight uppercase tracking-tight">
          {isUnwrapped ? headline : `Happy Father's Day, ${displayName}!`}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-400 font-sans font-medium mt-1">
          {isUnwrapped ? '🏆 The Award goes to a Legendary Father 🏆' : subtext}
        </p>
      </div>

      {/* Animation Stage */}
      <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
        {/* Shine Animation style */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes shineMove {
            0% { transform: translateX(-150%) translateY(-150%) rotate(45deg); }
            100% { transform: translateX(150%) translateY(150%) rotate(45deg); }
          }
          .shine-element {
            animation: shineMove 3s infinite linear;
          }
        `}} />

        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Ribbon tails (always visible but sway gently post-reveal) */}
          <motion.svg
            viewBox="0 0 100 100"
            className="absolute bottom-6 w-36 h-36 origin-top pointer-events-none overflow-visible"
            animate={
              isUnwrapped
                ? {
                    rotate: [-1.5, 1.5, -1.5],
                    transition: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
                  }
                : { rotate: 0 }
            }
          >
            {/* Left tail */}
            <path
              d="M38 40 L25 90 L40 80 L52 40 Z"
              fill={accentColor}
              opacity="0.9"
              stroke={accentColor}
              strokeWidth="1"
            />
            {/* Right tail */}
            <path
              d="M62 40 L75 90 L60 80 L48 40 Z"
              fill={accentColor}
              opacity="0.9"
              stroke={accentColor}
              strokeWidth="1"
            />
          </motion.svg>

          {/* Medal Base (Scalloped Circle) */}
          <motion.div
            className="relative w-44 h-44 rounded-full flex items-center justify-center overflow-hidden border-4 shadow-lg"
            style={{
              borderColor: accentColor,
              backgroundColor: primaryColor,
            }}
            initial={{ scale: 0.9 }}
            animate={isUnwrapped ? { scale: 1.15 } : { scale: 1 }}
            transition={{ type: 'spring', damping: 12 }}
          >
            {/* Inner Gold ring */}
            <div
              className="absolute inset-2 rounded-full border-2 border-dashed opacity-50"
              style={{ borderColor: accentColor }}
            />

            {/* Sweep Shine overlay */}
            {isUnwrapped && (
              <div
                className="absolute inset-0 pointer-events-none shine-element bg-gradient-to-r from-transparent via-white/40 to-transparent"
                style={{ width: '200%', height: '200%' }}
              />
            )}

            {/* Medal Center (Star / Text) */}
            <div className="relative flex flex-col items-center justify-center text-center p-3 select-none">
              <AnimatePresence mode="wait">
                {isUnwrapped ? (
                  // Revealed Center Star
                  <motion.svg
                    key="star"
                    viewBox="0 0 24 24"
                    className="w-16 h-16 filter drop-shadow-md"
                    style={{ fill: accentColor }}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: [0, 1.25, 1], rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  >
                    <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.21l8.2-1.192L12 .587z" />
                  </motion.svg>
                ) : (
                  // Mystery "?" or trophy icon
                  <motion.div
                    key="question"
                    className="text-4xl font-extrabold text-white opacity-85 select-none"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: [0.8, 1, 0.8] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  >
                    #1
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Wrapping Ribbon (covers the medal, peels away on click) */}
          <AnimatePresence>
            {!isUnwrapped && (
              <motion.div
                key={`wrapper-${resetKey}`}
                className="absolute inset-0 bg-gradient-to-tr from-slate-800 to-slate-700/90 rounded-[28px] shadow-2xl flex flex-col items-center justify-center p-6 border-2 border-slate-600/50 cursor-pointer"
                exit={{
                  scale: 0.6,
                  rotate: -45,
                  opacity: 0,
                  y: -50,
                  transition: { duration: 0.6, ease: 'backIn' },
                }}
              >
                <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-600 flex items-center justify-center mb-2 shadow-inner">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                </div>
                <span className="text-[10px] font-sans font-bold text-slate-300 uppercase tracking-widest">
                  Tap to Reveal Badge
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full flex justify-center mt-4 z-10">
        {isUnwrapped && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black uppercase tracking-wider rounded-xl shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <RotateCcw size={12} />
            Rewrap Badge 🏆
          </button>
        )}
      </div>

      {/* Congratulations Overlay */}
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
              <svg viewBox="0 0 24 24" className="w-10 h-10" style={{ fill: accentColor }}>
                <path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168L12 18.896l-7.334 3.857 1.4-8.168L.132 9.21l8.2-1.192L12 .587z" />
              </svg>
            </motion.div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2 uppercase tracking-tight">
              Honoring an Amazing Dad! 🏆
            </h3>
            <p className="text-xs sm:text-sm text-pink-100 font-sans max-w-sm px-4 leading-relaxed">
              Thank you for being our constant support, our guidance, and the greatest champion in our lives!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
