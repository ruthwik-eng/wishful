/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface ConfettiProps {
  triggerCount: number;
  burstType?: 'fountain' | 'explosion' | 'side';
}

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'star';
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export default function ConfettiCanvas({ triggerCount, burstType = 'explosion' }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  const colors = [
    '#f43f5e', // deep rose
    '#ec4899', // bright pink
    '#a855f7', // warm purple
    '#eab308', // shimmering gold
    '#3b82f6', // soft blue
    '#10b981', // emerald green
    '#ff7849', // peach orange
  ];

  const createParticle = (x: number, y: number, angle: number, speed: number): Particle => {
    const size = Math.random() * 8 + 6;
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const shapes: ('circle' | 'square' | 'triangle' | 'star')[] = ['circle', 'square', 'triangle', 'star'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    return {
      x,
      y,
      size,
      color: randomColor,
      shape,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
    };
  };

  const spawnBurst = (canvasWidth: number, canvasHeight: number) => {
    const particles = particlesRef.current;
    
    if (burstType === 'explosion') {
      // Center explosion
      const startX = canvasWidth / 2;
      const startY = canvasHeight * 0.45;
      const count = 120;
      
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 4;
        particles.push(createParticle(startX, startY, angle, speed));
      }
    } else if (burstType === 'side') {
      // Side fountains mirroring inwards
      const count = 60;
      // Left fountain
      for (let i = 0; i < count; i++) {
        const angle = -Math.random() * (Math.PI / 3) - 0.1; // Diagonal up-right
        const speed = Math.random() * 12 + 6;
        particles.push(createParticle(0, canvasHeight * 0.8, angle, speed));
      }
      // Right fountain
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI + Math.random() * (Math.PI / 3) + 0.1; // Diagonal up-left
        const speed = Math.random() * 12 + 6;
        particles.push(createParticle(canvasWidth, canvasHeight * 0.8, angle, speed));
      }
    } else {
      // Bottom fountain
      const startX = canvasWidth / 2;
      const startY = canvasHeight;
      const count = 100;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5; // Upward spray
        const speed = Math.random() * 10 + 6;
        particles.push(createParticle(startX, startY, angle, speed));
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Start initial burst code
    if (triggerCount > 0) {
      spawnBurst(canvas.width, canvas.height);
    }

    const drawStar = (cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) => {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fill();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18; // gravity
        p.vx *= 0.985; // drag
        p.rotation += p.rotationSpeed;
        p.opacity -= 0.007; // subtle decay

        if (p.opacity <= 0 || p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'star') {
          drawStar(0, 0, 5, p.size / 2, p.size / 4);
        }

        ctx.restore();
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Watch for trigger triggers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && triggerCount > 0) {
      spawnBurst(canvas.width, canvas.height);
    }
  }, [triggerCount]);

  return (
    <canvas
      id="confetti-overlay"
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-50 overflow-hidden"
    />
  );
}
