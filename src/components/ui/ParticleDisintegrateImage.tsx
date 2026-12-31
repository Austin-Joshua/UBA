import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, type MotionValue } from 'framer-motion';

interface Particle {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  delay: number;
}

const UBA_ACCENTS = ['#D4A847', '#E3BC61', '#C84B31', '#0F3528'] as const;

interface ParticleDisintegrateImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  style?: { scale?: MotionValue<number> };
}

/**
 * Lightweight Canvas 2D Particle Disintegration & Reconstruction wrapper.
 * - Samples the actual artwork into a bounded grid (~1,800 particles max) for silky 60fps.
 * - Disperses outward with subtle UBA palette accents, then smoothly reconstructs back into the crisp <img>.
 * - Automatically STOPS requestAnimationFrame when inactive (zero continuous CPU/GPU burn).
 * - Renders a pure static <img> when `prefers-reduced-motion: reduce` or on narrow mobile (< 640px).
 */
export default function ParticleDisintegrateImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  style,
}: ParticleDisintegrateImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const runningRef = useRef(false);
  const hasPlayedOnceRef = useRef(false);
  const [canvasActive, setCanvasActive] = useState(false);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    runningRef.current = false;
    setCanvasActive(false);
  }, []);

  const canAnimate = useCallback(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.innerWidth < 640) return false;
    return true;
  }, []);

  const triggerDisintegrateAndReconstruct = useCallback(() => {
    if (!canAnimate() || runningRef.current) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!container || !canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const width = Math.round(container.clientWidth);
    const height = Math.round(container.clientHeight);
    if (width <= 0 || height <= 0) return;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sample artwork on a small offscreen canvas (bounded density for crisp 60fps)
    const cols = 54;
    const rows = Math.max(20, Math.round((height / width) * cols));
    const cellW = width / cols;
    const cellH = height / rows;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sCtx = sampleCanvas.getContext('2d');
    if (!sCtx) return;

    try {
      sCtx.drawImage(img, 0, 0, cols, rows);
      const data = sCtx.getImageData(0, 0, cols, rows).data;

      const particles: Particle[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const a = data[i + 3];
          if (a < 40) continue;
          const ox = c * cellW;
          const oy = r * cellH;
          const angle = Math.atan2(r - rows / 2, c - cols / 2) + (Math.random() - 0.5) * 0.9;
          const speed = 1.6 + Math.random() * 4.2;
          const useAccent = Math.random() < 0.14;
          particles.push({
            x: ox,
            y: oy,
            ox,
            oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - Math.random() * 1.1,
            size: Math.max(2.2, Math.min(cellW, cellH) * 0.92),
            color: useAccent
              ? UBA_ACCENTS[Math.floor(Math.random() * UBA_ACCENTS.length)]
              : `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`,
            alpha: 1,
            delay: (c / cols) * 0.25 + Math.random() * 0.12,
          });
        }
      }

      particlesRef.current = particles;
      runningRef.current = true;
      setCanvasActive(true);

      const start = performance.now();
      const disperseDuration = 780;
      const reconstructDuration = 920;
      const totalDuration = disperseDuration + reconstructDuration + 250;

      const tick = (now: number) => {
        const elapsed = now - start;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localElapsed = Math.max(0, elapsed - p.delay * 400);

          if (localElapsed <= disperseDuration) {
            const t = localElapsed / disperseDuration;
            const easedOut = 1 - Math.pow(1 - t, 3);
            p.x = p.ox + p.vx * easedOut * 34;
            p.y = p.oy + p.vy * easedOut * 34;
            p.alpha = Math.max(0.18, 1 - t * 0.72);
          } else {
            const t = Math.min(1, (localElapsed - disperseDuration) / reconstructDuration);
            const easedInOut = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            const startX = p.ox + p.vx * 34;
            const startY = p.oy + p.vy * 34;
            p.x = startX + (p.ox - startX) * easedInOut;
            p.y = startY + (p.oy - startY) * easedInOut;
            p.alpha = 0.28 + easedInOut * 0.72;
          }

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        ctx.globalAlpha = 1;

        if (elapsed < totalDuration && runningRef.current) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, width, height);
          stopLoop();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Fail gracefully to static <img> if canvas readback is unavailable
      stopLoop();
    }
  }, [canAnimate, stopLoop]);

  // Play once on desktop entrance after image finishes loading
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !canAnimate()) return undefined;

    let timerId: number | null = null;
    const playOnce = () => {
      if (hasPlayedOnceRef.current) return;
      hasPlayedOnceRef.current = true;
      timerId = window.setTimeout(() => {
        triggerDisintegrateAndReconstruct();
      }, 420);
    };

    if (img.complete && img.naturalWidth > 0) {
      playOnce();
    } else {
      img.addEventListener('load', playOnce, { once: true });
    }

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      img.removeEventListener('load', playOnce);
      stopLoop();
    };
  }, [canAnimate, stopLoop, triggerDisintegrateAndReconstruct]);

  return (
    <div
      ref={containerRef}
      data-testid="particle-hero-artwork"
      data-particle-active={canvasActive ? 'true' : 'false'}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          triggerDisintegrateAndReconstruct();
        }
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.img
        ref={imgRef}
        src={src}
        alt={alt}
        style={style}
        className={`w-full h-full object-cover object-center transition-opacity duration-200 ${
          canvasActive ? 'opacity-0' : 'opacity-100'
        } ${imgClassName}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-200 ${
          canvasActive ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
