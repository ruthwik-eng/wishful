/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sparkles, Wind, Flame } from 'lucide-react';

interface BirthdayCakeProps {
  onBlowOut: () => void;
}

export default function BirthdayCake({ onBlowOut }: BirthdayCakeProps) {
  // Candle states: buy default, all 5 candles are lit (true)
  const [candles, setCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [isBlown, setIsBlown] = useState<boolean>(false);
  const [showWishOverlay, setShowWishOverlay] = useState<boolean>(false);

  // Toggle individual candle lit state
  const toggleCandle = (idx: number) => {
    if (isBlown) return; // Prevent toggling once fully blown out
    const updated = [...candles];
    updated[idx] = !updated[idx];
    setCandles(updated);
  };

  // Blow out all lit candles
  const handleBlowout = () => {
    if (isBlown) return;
    setIsBlown(true);
    setCandles([false, false, false, false, false]); // Extinguish all
    
    // Trigger celebration effects
    onBlowOut();
    
    // Show magical congratulatory wish made overlay
    setShowWishOverlay(true);
    setTimeout(() => {
      setShowWishOverlay(false);
    }, 4500);
  };

  // Reset cake to blow again
  const handleReset = () => {
    setCandles([true, true, true, true, true]);
    setIsBlown(false);
    setShowWishOverlay(false);
  };

  const activeCandleCount = candles.filter(c => c).length;

  return (
    <div id="birthday-cake-widget" className="relative flex flex-col items-center justify-center p-8 bg-white/60 backdrop-blur-xl border border-white rounded-[40px] shadow-2xl max-w-sm w-full mx-auto relative select-none">
      {/* Decorative tag top */}
      <div className="mb-4">
        <span className="inline-block px-3 py-1 bg-pink-100 text-pink-600 text-[9px] font-black uppercase tracking-[0.25em] rounded-full">Interactive Cake</span>
      </div>

      {/* Dynamic Title */}
      <h3 className="font-sans text-xs font-black tracking-wider uppercase text-slate-400 mb-1 text-center z-10 w-full flex items-center justify-center gap-1.5">
        <Sparkles size={13} className="text-pink-500 animate-spin" style={{ animationDuration: '4s' }} />
        Interactive Birthday Cake
      </h3>
      <p className="text-[11px] text-slate-400/80 mb-6 text-center font-sans z-10">
        {isBlown 
          ? "Your wish has been sent to the stars! ✨" 
          : "Tap candles to toggle, then click button to blow and make a wish!"
        }
      </p>

      {/* SVG Cake Workspace */}
      <div className="relative w-64 h-56 flex items-end justify-center mb-6 select-none">
        
        {/* Render Candles */}
        <div className="absolute top-2 left-0 right-0 h-16 flex justify-around px-8 z-20">
          {candles.map((isLit, idx) => {
            // Horizontal skew positions for authentic placement on the cake top
            const xOffset = [10, 5, 0, -5, -10][idx];

            return (
              <div 
                key={idx} 
                className="flex flex-col items-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
                style={{ transform: `translateX(${xOffset}px)` }}
                onClick={() => toggleCandle(idx)}
              >
                {/* Flame state */}
                {isLit ? (
                  <div className="relative w-5 h-8 flex items-center justify-center">
                    {/* Flame outer glow */}
                    <div className="absolute w-4 h-6 bg-amber-400 rounded-full blur-[2px] opacity-70 animate-candle-flicker" />
                    {/* Inner flame core */}
                    <div className="absolute w-2 h-4 bg-orange-500 rounded-full" />
                    <div className="absolute bottom-0 w-1 h-2 bg-yellow-200 rounded-full" />
                  </div>
                ) : (
                  <div className="relative w-5 h-8 flex flex-col items-center justify-end">
                    {/* Gentle curl of smoke for extinguishment */}
                    {isBlown && (
                      <div className="absolute top-[-8px] w-1.5 h-6 bg-slate-300 rounded-full blur-[0.5px] animate-pulse duration-1000 opacity-60 animate-bounce" />
                    )}
                    {/* Small unlit wick */}
                    <div className="w-0.5 h-1.5 bg-slate-800 rounded-sm mb-[-2px]" />
                  </div>
                )}
                
                {/* Physical candle stick */}
                <div 
                  className={`w-3 h-10 rounded-t-md border border-white/20 transition-all ${
                    isLit ? 'shadow-[0_0_8px_rgba(251,146,60,0.3)]' : ''
                  }`}
                  style={{
                    background: idx % 2 === 0 
                      ? 'repeating-linear-gradient(45deg, #f43f5e, #f43f5e 4px, #fdba74 4px, #fdba74 8px)' 
                      : 'repeating-linear-gradient(45deg, #a855f7, #a855f7 4px, #c084fc 4px, #c084fc 8px)'
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Outer Cake Chassis */}
        <svg viewBox="0 0 200 160" className="w-full h-full drop-shadow-xl z-10" width="100%">
          {/* Stand Plate */}
          <path d="M 20,135 Q 20,145 100,145 Q 180,145 180,135 Z" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="2" />
          <path d="M 45,135 L 75,155 L 125,155 L 155,135 Z" fill="#cbd5e1" />
          
          {/* Cake Layer 1 (Bottom, Vanilla Frosting) */}
          <rect x="35" y="85" width="130" height="50" rx="6" fill="#fbcfe8" />
          
          {/* Strawberry Dripped Jam */}
          <path d="M 35,85 
                   C 35,95 45,100 45,95 
                   C 45,102 55,105 60,95 
                   C 60,105 70,110 75,98 
                   C 75,104 85,108 90,95 
                   C 95,106 105,108 110,95
                   C 112,104 122,108 127,95
                   C 129,105 139,107 144,95
                   C 145,103 155,105 160,95
                   C 162,102 165,100 165,85 Z" fill="#ec4899" />

          {/* Icing sprinkles on bottom layer */}
          <ellipse cx="60" cy="118" rx="1.5" ry="3" fill="#fbbf24" transform="rotate(30, 60, 118)" />
          <ellipse cx="90" cy="122" rx="1.5" ry="3" fill="#a855f7" transform="rotate(-40, 90, 122)" />
          <ellipse cx="115" cy="115" rx="1.5" ry="3" fill="#3b82f6" transform="rotate(20, 115, 115)" />
          <ellipse cx="140" cy="120" rx="1.5" ry="3" fill="#10b981" transform="rotate(-15, 140, 120)" />

          {/* Cake Layer 2 (Top, Chocolate Layer) */}
          <rect x="50" y="45" width="100" height="40" rx="4" fill="#a16207" />
          
          {/* Vanilla dripping icing on Layer 2 */}
          <path d="M 50,45
                   C 50,53 58,58 58,52
                   C 58,58 68,60 70,52
                   C 70,59 80,62 84,52
                   C 86,58 96,62 100,52
                   C 102,59 112,61 115,52
                   C 117,59 127,61 130,52
                   C 132,58 140,57 140,45 M 140,45 Z" fill="#fdf2f8" />
                   
          {/* Sprinkles on top layer */}
          <circle cx="70" cy="72" r="2" fill="#ec4899" />
          <circle cx="95" cy="68" r="2" fill="#fbbf24" />
          <circle cx="120" cy="74" r="2" fill="#3b82f6" />
          <circle cx="132" cy="66" r="2" fill="#a855f7" />

          {/* Glowing candle socket support */}
          <ellipse cx="100" cy="45" rx="42" ry="4" fill="#854d0e" opacity="0.3" />
        </svg>
      </div>

      {/* Button Interface */}
      <div id="cake-action-buttons" className="flex flex-col gap-2.5 w-full z-20">
        {!isBlown ? (
          <button
            id="blow-candles-submit"
            type="button"
            className="w-full px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg shadow-pink-200 hover:scale-105 active:scale-98 transition-all flex items-center justify-center gap-2 group cursor-pointer focus:outline-none"
            onClick={handleBlowout}
          >
            <Wind size={14} className="group-hover:animate-bounce" />
            MAKE A WISH & BLOW {activeCandleCount > 0 ? `(${activeCandleCount})` : ''}
          </button>
        ) : (
          <button
            id="relight-candles-btn"
            type="button"
            className="w-full px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-lg hover:scale-105 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none"
            onClick={handleReset}
          >
            <Flame size={14} />
            RELIGHT CANDLES 🎂
          </button>
        )}
      </div>

      {/* magical Glassmorphism Wish Made Overlay */}
      {showWishOverlay && (
        <div id="wish-made-dialog" className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center p-6 text-center animate-fade-in z-30 overflow-hidden border border-white/20">
          <div className="absolute -top-10 -left-10 w-24 h-24 bg-rose-500/30 rounded-full blur-2xl" />
          <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-yellow-500/30 rounded-full blur-2xl" />
          
          <div className="bg-amber-100 rounded-full p-4 mb-4 animate-bounce shadow-lg">
            <Sparkles className="h-8 w-8 text-amber-500 animate-pulse" />
          </div>
          <h4 className="font-display text-2xl font-bold text-white mb-2 tracking-tight">
            Wish Sent! 🌠
          </h4>
          <p className="text-sm text-pink-200 font-sans px-2">
            “Your secret birthday wish was sealed on the morning breeze. May the universe conspire to bring you boundless growth, success, and pure joy!”
          </p>
          <div className="mt-4 flex gap-1 justify-center">
            <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping delay-150" />
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping delay-300" />
          </div>
        </div>
      )}
    </div>
  );
}
