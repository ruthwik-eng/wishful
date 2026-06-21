/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useProgress } from '@react-three/drei';

export default function CakeLoader() {
  const { progress, active } = useProgress();

  // Don't render if loading is complete
  if (!active && progress >= 100) return null;

  return (
    <div 
      id="cake-loader-container" 
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/70 backdrop-blur-md rounded-[32px] p-8 transition-opacity duration-500"
      style={{ opacity: progress >= 100 ? 0 : 1, pointerEvents: active ? 'auto' : 'none' }}
    >
      <div className="flex items-center gap-3 mb-4 animate-pulse">
        <span className="text-4xl animate-bounce" style={{ animationDuration: '2s' }}>🍰</span>
        <span className="text-xs font-sans font-black uppercase tracking-[0.25em] text-pink-600">
          Baking your cake...
        </span>
      </div>
      
      {/* Progress Track */}
      <div className="w-64 bg-pink-100/50 rounded-full h-3 border border-pink-200/30 overflow-hidden shadow-inner">
        <div 
          className="bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 h-full rounded-full transition-all duration-300 ease-out shadow-sm"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {/* Percentage Text */}
      <span className="mt-2 text-xs font-mono font-black text-rose-500">
        {progress.toFixed(0)}% Loaded
      </span>
      
      <p className="mt-4 text-[9px] text-slate-400 font-sans font-black tracking-widest uppercase">
        Preheating candles and sprinkles
      </p>
    </div>
  );
}
