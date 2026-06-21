/**
 * CenterpieceChapter — Occasion-aware dispatcher that renders the correct
 * centerpiece component based on the wish's occasion template.
 *
 * - 'cake3d'   → lazy-loads CakeShowcase (birthday only — react-three-fiber)
 * - 'hearts'   → HeartsCenterpiece (anniversary — CSS/SVG/Framer Motion)
 * - 'flowers'  → FlowersCenterpiece (mother's day — CSS/SVG/Framer Motion)
 * - 'badge'    → BadgeCenterpiece (father's day — CSS/SVG/Framer Motion)
 * - 'confetti' → ConfettiCenterpiece (custom/default — CSS/SVG/Framer Motion)
 *
 * HARD CONSTRAINT: Unknown/missing centerpiece types fall back to 'confetti',
 * NEVER to 'cake3d'. The 3D canvas + WebGL are birthday-exclusive.
 */

import React, { Suspense } from 'react';
import type { CenterpieceType } from '../config/occasionTemplates';

// Lazy-load CakeShowcase so react-three-fiber is only bundled for birthday wishes
const CakeShowcase = React.lazy(() => import('./CakeShowcase'));

// Lightweight centerpieces — can be eagerly imported (small CSS/SVG bundles)
import HeartsCenterpiece from './centerpieces/HeartsCenterpiece';
import FlowersCenterpiece from './centerpieces/FlowersCenterpiece';
import BadgeCenterpiece from './centerpieces/BadgeCenterpiece';
import ConfettiCenterpiece from './centerpieces/ConfettiCenterpiece';

interface CenterpieceChapterProps {
  centerpieceType: CenterpieceType | string;
  recipientName: string;
  headline: string;
  subtext: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
  primaryColor: string;
  accentColor: string;
  occasionMeta?: Record<string, any>;
}

/** Loading fallback for the lazy-loaded 3D cake centerpiece */
function CakeLoadingFallback() {
  return (
    <section className="w-full flex flex-col items-center bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-6 sm:p-8 shadow-2xl relative select-none overflow-hidden max-w-5xl mx-auto min-h-[350px] justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
        <span className="text-xs font-sans font-bold text-slate-400 uppercase tracking-wider">
          Loading 3D experience...
        </span>
      </div>
    </section>
  );
}

export default function CenterpieceChapter({
  centerpieceType,
  recipientName,
  headline,
  subtext,
  triggerConfetti,
  primaryColor,
  accentColor,
}: CenterpieceChapterProps) {
  // Shared props for all lightweight (non-3D) centerpieces
  const sharedProps = {
    recipientName,
    headline,
    subtext,
    triggerConfetti,
    primaryColor,
    accentColor,
  };

  // Strict switch — no default-to-cake3d. Unknown types get confetti.
  switch (centerpieceType) {
    case 'cake3d':
      return (
        <Suspense fallback={<CakeLoadingFallback />}>
          <CakeShowcase
            recipientName={recipientName}
            triggerConfetti={triggerConfetti}
          />
        </Suspense>
      );

    case 'hearts':
      return <HeartsCenterpiece {...sharedProps} />;

    case 'flowers':
      return <FlowersCenterpiece {...sharedProps} />;

    case 'badge':
      return <BadgeCenterpiece {...sharedProps} />;

    case 'confetti':
      return <ConfettiCenterpiece {...sharedProps} />;

    default:
      // HARD CONSTRAINT: Unknown centerpiece → confetti, NEVER cake3d
      return <ConfettiCenterpiece {...sharedProps} />;
  }
}
