/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Heart, Star, Sparkle } from 'lucide-react';
import { FloatingElement } from '../types';
import { balloonColors } from '../data';

export default function FloatingBackground() {
  const [elements, setElements] = useState<FloatingElement[]>([]);

  useEffect(() => {
    // Build static float coordinates on component mount to avoid hydration/initial drift issues
    const generated: FloatingElement[] = [];
    
    // 1. Spawning balloons (10 balloons)
    for (let i = 0; i < 10; i++) {
      generated.push({
        id: i,
        type: 'balloon',
        left: 3 + i * 9.5 + Math.random() * 5, // Evenly distributed across screen width
        color: balloonColors[i % balloonColors.length],
        size: 38 + Math.random() * 26,
        delay: Math.random() * 8,
        duration: 13 + Math.random() * 12,
        yOffset: Math.random() * 100,
      });
    }

    // 2. Spawning stars (10 stars)
    const starColors = ['#fef08a', '#fde047', '#fef3c7', '#ffffff'];
    for (let i = 0; i < 10; i++) {
      generated.push({
        id: i + 20,
        type: 'star',
        left: Math.random() * 92 + 4,
        color: starColors[i % starColors.length],
        size: 14 + Math.random() * 14,
        delay: Math.random() * 10,
        duration: 11 + Math.random() * 9,
        yOffset: Math.random() * 100,
      });
    }

    // 3. Spawning hearts (12 hearts)
    const heartColors = ['#fda4af', '#f43f5e', '#be123c', '#ec4899', '#f472b6'];
    for (let i = 0; i < 12; i++) {
      generated.push({
        id: i + 40,
        type: 'heart',
        left: Math.random() * 92 + 4,
        color: heartColors[i % heartColors.length],
        size: 12 + Math.random() * 16,
        delay: Math.random() * 9,
        duration: 11 + Math.random() * 10,
        yOffset: Math.random() * 100,
      });
    }

    // 4. Spawning sparkles (10 sparkles)
    for (let i = 0; i < 10; i++) {
      generated.push({
        id: i + 60,
        type: 'sparkle',
        left: Math.random() * 92 + 4,
        color: '#fde047',
        size: 11 + Math.random() * 11,
        delay: Math.random() * 12,
        duration: 8 + Math.random() * 8,
        yOffset: Math.random() * 100,
      });
    }

    setElements(generated);
  }, []);

  return (
    <div id="floating-background-root" className="fixed inset-0 w-full h-full pointer-events-none overflow-hidden select-none z-0">
      {elements.map((el) => {
        // Selection of speed animations based on sizes
        const speedClass =
          el.duration > 18
            ? 'animate-float-slow'
            : el.duration > 12
            ? 'animate-float-medium'
            : 'animate-float-fast';

        return (
          <div
            key={el.id}
            className={`absolute bottom-[-100px] transition-opacity duration-1000 ${speedClass}`}
            style={{
              left: `${el.left}%`,
              animationDelay: `${el.delay}s`,
              animationDuration: `${el.duration}s`,
              opacity: el.type === 'balloon' ? 0.35 : 0.45,
            }}
          >
            {el.type === 'balloon' && (
              <div className="flex flex-col items-center relative">
                {/* Balloon body */}
                <div
                  className="rounded-full shadow-lg"
                  style={{
                    width: `${el.size}px`,
                    height: `${el.size * 1.2}px`,
                    background: el.color,
                    boxShadow: 'inset -6px -6px 12px rgba(0,0,0,0.25), 0 10px 15px -3px rgba(0,0,0,0.1)',
                  }}
                />
                {/* Balloon knot */}
                <div
                  className="w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent mt-[-1px]"
                  style={{ borderBottomColor: el.color.includes('be185d') ? '#be185d' : 'rgba(236,72,153,0.8)' }}
                />
                {/* Balloon string */}
                <svg width="2" height="60" className="opacity-40">
                  <path
                    d="M 1 0 Q -2 15, 1 30 T 1 60"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            )}

            {el.type === 'star' && (
              <Star
                size={el.size}
                className="fill-current drop-shadow-[0_0_4px_currentColor]"
                style={{ color: el.color }}
              />
            )}

            {el.type === 'heart' && (
              <Heart
                size={el.size}
                className="fill-current drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
                style={{ color: el.color }}
              />
            )}

            {el.type === 'sparkle' && (
              <Sparkle
                size={el.size}
                className="animate-pulse fill-current text-amber-200 drop-shadow-[0_0_6px_rgba(253,224,71,0.6)]"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
