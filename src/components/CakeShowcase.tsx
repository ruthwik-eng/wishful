/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import { Flame, Wind, RotateCcw, Mic, MicOff, Sparkles } from 'lucide-react';
import CakeScene from './CakeScene';
import CakeLoader from './CakeLoader';

// Simple check to verify WebGL capability
function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

interface CakeShowcaseProps {
  recipientName: string;
  triggerConfetti: (type: 'fountain' | 'explosion' | 'side') => void;
}

export default function CakeShowcase({ recipientName, triggerConfetti }: CakeShowcaseProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  // Interactive triggers
  const [relightTrigger, setRelightTrigger] = useState(0);
  const [extinguishTrigger, setExtinguishTrigger] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  // Lazy loading 3D assets
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  // Audio / Mic states
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const blowStartTimeRef = useRef<number | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Detect WebGL support, screen size, and reduced motion settings
  useEffect(() => {
    setWebglAvailable(checkWebGLSupport());

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    motionQuery.addEventListener('change', handleMotionChange);

    const checkDevice = () => {
      const isNarrow = window.innerWidth <= 640;
      const lowCores = navigator.hardwareConcurrency !== undefined && navigator.hardwareConcurrency <= 4;
      setIsMobile(isNarrow || lowCores);
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', checkDevice);
      // Clean up audio on unmount
      stopMicrophone();
    };
  }, []);

  // Web Audio API analysis loop
  const checkVolume = () => {
    if (!analyserRef.current || !isListening) return;
    
    const analyser = analyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const average = sum / dataArray.length;

    // A blow near the microphone generates a lot of low-frequency volume
    // Threshold is 35 (out of 255) for general sensitivity
    if (average > 35) {
      if (blowStartTimeRef.current === null) {
        blowStartTimeRef.current = Date.now();
      } else if (Date.now() - blowStartTimeRef.current > 600) {
        // Sustained blow for ~600ms! Blow out all candles
        handleAllFlamesExtinguished();
        stopMicrophone();
        return;
      }
    } else {
      blowStartTimeRef.current = null;
    }

    animationFrameIdRef.current = requestAnimationFrame(checkVolume);
  };

  const startMicrophone = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      micStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      source.connect(analyser);
      setIsListening(true);
      blowStartTimeRef.current = null;
    } catch (err: any) {
      console.error('Microphone access denied or unavailable:', err);
      setMicError('Mic access denied. Tap candles instead!');
      setIsListening(false);
    }
  };

  const stopMicrophone = () => {
    setIsListening(false);
    blowStartTimeRef.current = null;
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }
  };

  // Run start/stop mic checks when listening state toggles
  useEffect(() => {
    if (isListening) {
      checkVolume();
    } else {
      stopMicrophone();
    }
  }, [isListening]);

  const toggleMicListening = () => {
    if (isListening) {
      stopMicrophone();
    } else {
      startMicrophone();
    }
  };

  const handleAllFlamesExtinguished = () => {
    if (wishMade) return;
    setWishMade(true);
    setShowOverlay(true);
    setExtinguishTrigger((prev) => prev + 1);
    
    // Confetti chimes
    triggerConfetti('fountain');
    setTimeout(() => {
      triggerConfetti('side');
    }, 300);

    // Auto-scroll to Memories Gallery polaroid block after 1.5s
    setTimeout(() => {
      setShowOverlay(false);
      const gallery = document.getElementById('memories-gallery');
      if (gallery) {
        gallery.scrollIntoView({ behavior: 'smooth' });
      }
    }, 1500);
  };

  const handleRelight = () => {
    setWishMade(false);
    setShowOverlay(false);
    stopMicrophone();
    setRelightTrigger((prev) => prev + 1);
  };

  const displayName = recipientName.trim() ? recipientName : 'Special Someone';

  // Graceful Static WebGL Fallback Card
  if (!webglAvailable) {
    return (
      <section 
        id="cake-showcase-fallback" 
        className="w-full py-16 px-8 bg-gradient-to-tr from-rose-50 via-pink-50 to-amber-50 rounded-[40px] shadow-2xl border border-white max-w-4xl mx-auto text-center flex flex-col items-center justify-center min-h-[350px]"
      >
        <div className="text-7xl mb-6 animate-bounce" style={{ animationDuration: '3s' }}>🎂</div>
        <h2 className="font-display text-3xl font-black text-slate-800 mb-3 uppercase tracking-tight">
          Make a wish, {displayName}! 🎂
        </h2>
        <p className="text-sm text-slate-500 font-sans max-w-md mb-8 leading-relaxed">
          Your browser or device doesn't support WebGL 3D graphics, but your magical birthday wish is still ready. Close your eyes, think of something beautiful, and hit the button below!
        </p>
        <button
          id="fallback-make-wish-btn"
          type="button"
          onClick={() => {
            setWishMade(true);
            setShowOverlay(true);
            triggerConfetti('explosion');
            setTimeout(() => {
              setShowOverlay(false);
              const gallery = document.getElementById('memories-gallery');
              if (gallery) gallery.scrollIntoView({ behavior: 'smooth' });
            }, 1800);
          }}
          className="px-8 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-pink-200 hover:scale-105 active:scale-98 transition-all flex items-center gap-2 cursor-pointer focus:outline-none"
        >
          <Sparkles size={14} className="animate-spin" style={{ animationDuration: '3s' }} />
          MAKE MY WISH ✨
        </button>

        {/* wish overlay for fallback */}
        {showOverlay && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-50 animate-fade-in">
            <div className="bg-amber-100 rounded-full p-5 mb-5 animate-bounce shadow-lg">
              <Sparkles className="h-10 w-10 text-amber-500 animate-pulse" />
            </div>
            <h4 className="font-display text-3xl font-black text-white mb-2 uppercase">Wish Sent! 🌟</h4>
            <p className="text-sm text-pink-200 font-sans max-w-sm">
              Your secret wish has been registered. May it blossom into reality!
            </p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section 
      id="3d-cake-showcase-section" 
      className="w-full flex flex-col items-center bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-6 sm:p-8 shadow-2xl relative select-none overflow-hidden max-w-5xl mx-auto"
    >
      {/* Decorative tag */}
      <div className="mb-3">
        <span className="inline-block px-3.5 py-1 bg-pink-100 text-pink-600 text-[9.5px] font-black uppercase tracking-[0.25em] rounded-full animate-pulse">
          3D Centerpiece
        </span>
      </div>

      {/* Header and instruction */}
      <h2 className="font-display text-3xl sm:text-4xl font-black text-slate-800 text-center leading-none tracking-tight mb-1 uppercase">
        Make a wish, {displayName}! 🎂
      </h2>
      <p className="text-[11px] sm:text-xs text-slate-400 font-sans font-medium mb-6 text-center max-w-md">
        {wishMade 
          ? "✨ Your wish is flying to the stars! ✨" 
          : isListening 
            ? "🌬️ Blow continuously into your microphone now!" 
            : "Drag to rotate the cake. Click individual flames to extinguish them!"
        }
      </p>

      {/* 3D Canvas Container */}
      <div 
        ref={containerRef}
        className={`relative w-full h-[50vh] sm:h-[65vh] rounded-[32px] overflow-hidden bg-gradient-to-b from-rose-50/30 via-pink-50/20 to-amber-50/10 border border-pink-100/50 shadow-inner flex items-center justify-center transition-all ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {/* HTML Loading overlay - renders on top of Canvas while model loads */}
        <CakeLoader />

        {shouldLoad3D && (
          <Canvas
            dpr={isMobile ? 1.0 : [1.0, 1.5]}
            camera={{ position: [0, 3, 5.5], fov: 38 }}
            shadows
            gl={{ antialias: true, alpha: true }}
            {...({ style: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', touchAction: 'none' } } as any)}
          >
            {/* Ambient lighting */}
            <ambientLight intensity={1.2} />
            
            {/* Reflected environment map */}
            <Environment preset="apartment" />

            {/* Suspense INSIDE Canvas so the Canvas stays mounted during loading */}
            <Suspense fallback={null}>
              <CakeScene
                onAllFlamesExtinguished={handleAllFlamesExtinguished}
                relightTrigger={relightTrigger}
                prefersReducedMotion={prefersReducedMotion}
                isDragging={isDragging}
                setIsDragging={setIsDragging}
                extinguishTrigger={extinguishTrigger}
                isMobile={isMobile}
              />
            </Suspense>

            {/* Ground contact shadow - reduced resolution on mobile for performance */}
            <ContactShadows
              position={[0, -1.0, 0]}
              opacity={0.65}
              scale={12}
              blur={2.5}
              far={3}
              resolution={isMobile ? 128 : 512}
            />
          </Canvas>
        )}

        {/* Live wish overlay when all blown out */}
        {showOverlay && (
          <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in z-20">
            <div className="bg-amber-100 rounded-full p-4 mb-4 animate-bounce shadow-lg">
              <Sparkles className="h-8 w-8 text-amber-500 animate-pulse" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight uppercase">
              Your wish has been made! 🌟
            </h3>
            <p className="text-xs sm:text-sm text-pink-200 font-sans max-w-sm px-4">
              “Close your eyes and let it settle in. The universe is already crafting the layout of your next beautiful chapter!”
            </p>
          </div>
        )}
      </div>

      {/* Showcase Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full mt-6 z-10">
        
        {/* Blow/Mic toggle button */}
        {!wishMade && (
          <button
            id="mic-blow-action-toggle"
            type="button"
            onClick={toggleMicListening}
            className={`px-5 py-3 rounded-2xl font-sans font-bold text-xs tracking-wider uppercase shadow-md flex items-center gap-2 cursor-pointer transition-all duration-300 ${
              isListening
                ? 'bg-red-500 text-white animate-pulse shadow-red-200 border-red-400 scale-103'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {isListening ? (
              <>
                <MicOff size={14} />
                Stop Mic 🎙️
              </>
            ) : (
              <>
                <Mic size={14} className="text-pink-500" />
                Try blowing instead 🌬️
              </>
            )}
          </button>
        )}

        {/* Relight button */}
        <button
          id="relight-centerpiece-btn"
          type="button"
          onClick={handleRelight}
          className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-sans font-bold text-xs tracking-wider uppercase rounded-2xl shadow-lg flex items-center gap-1.5 transition-all cursor-pointer focus:outline-none hover:scale-103"
        >
          <RotateCcw size={13} />
          Relight 🕯️
        </button>
      </div>

      {/* Mic status or error chimes */}
      {micError && !wishMade && (
        <span className="text-[10px] text-red-500 font-medium mt-2 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          ⚠️ {micError}
        </span>
      )}
      {isListening && !wishMade && (
        <span className="text-[10px] text-pink-600 font-black tracking-widest mt-2 uppercase animate-pulse flex items-center gap-1">
          <Wind size={11} className="animate-bounce" /> Listening for a puff of air...
        </span>
      )}
    </section>
  );
}
