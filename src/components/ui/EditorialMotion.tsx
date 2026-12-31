import { useRef, type ReactNode, type PointerEvent } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

import { LIVING_ROOTS_MOTION } from '../../design/tokens';

const EDITORIAL_EASE = LIVING_ROOTS_MOTION.easeOut;

interface StaggerRevealHeadingProps {
  lines: string[];
  className?: string;
  accentLineIndex?: number;
  accentClassName?: string;
  as?: 'h1' | 'h2';
}

/**
 * Portfolio-grade masked word/line reveal heading.
 * Honours prefers-reduced-motion and avoids layout shifts.
 */
export function StaggerRevealHeading({
  lines,
  className = '',
  accentLineIndex,
  accentClassName = '',
  as = 'h1',
}: StaggerRevealHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => {
        const isAccent = i === accentLineIndex;
        return (
          <span key={`${line}-${i}`} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.65,
                delay: 0.08 + i * 0.1,
                ease: EDITORIAL_EASE,
              }}
              className={`block will-change-transform ${isAccent ? accentClassName : ''}`}
            >
              {line}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

interface ParallaxMediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  speed?: number;
  children?: ReactNode;
}

/**
 * Scroll-linked parallax media frame with smooth image reveal.
 * Automatically disables parallax offset when prefers-reduced-motion is enabled.
 */
export function ParallaxMediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  speed = 36,
  children,
}: ParallaxMediaFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={prefersReducedMotion ? undefined : { y }}
        initial={prefersReducedMotion ? false : { scale: 1.08, opacity: 0.7 }}
        whileInView={{ scale: 1.06, opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
      {children}
    </div>
  );
}

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Consistent scroll-triggered reveal wrapper.
 */
export function SectionReveal({ children, className = '', delay = 0 }: SectionRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Restrained desktop-only pointer tilt (`±3deg` default) using rAF DOM transforms
 * so hover interactions feel tactile with zero React re-renders.
 */
export function TiltCard({ children, className = '', maxTilt = 3 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      const rotateY = nx * maxTilt * 2;
      const rotateX = -ny * maxTilt * 2;
      el.style.transition = 'transform 120ms ease-out';
      el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
  };

  const handleLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = ref.current;
    if (el) {
      el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
