"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { EASE_CINEMATIC } from "@/lib/animations";

const HeroMountains = dynamic(() => import("./HeroMountains"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 w-full h-full bg-night-sky" aria-hidden="true" />
  ),
});

const SCRAMBLE_ALPHA = "ABCDEFGHJKLNOPQRSTUVXYZ";
const SCRAMBLE_DIGITS = "0123456789";

function getScrambleGlyph(targetChar: string): string {
  const pool = /\d/.test(targetChar) ? SCRAMBLE_DIGITS : SCRAMBLE_ALPHA;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Decodes target text with a left-to-right scrambled glyph reveal.
 */
function ScrambledText({
  text,
  delay = 950,
  duration = 950,
}: {
  text: string;
  delay?: number;
  duration?: number;
}) {
  const [displayChars, setDisplayChars] = useState<string[]>(() => text.split(""));
  const [lockedCount, setLockedCount] = useState<number>(text.length);
  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const runScramble = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayChars(text.split(""));
      setLockedCount(text.length);
      return;
    }

    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const targetChars = text.split("");
    const frameInterval = 42;
    let startTime: number | null = null;
    let lastTick = 0;

    setLockedCount(0);
    setDisplayChars(targetChars.map((ch) => (ch === " " ? " " : getScrambleGlyph(ch))));

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
        lastTick = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const nextLocked = Math.floor(progress * targetChars.length);

      if (progress >= 1) {
        setDisplayChars(targetChars);
        setLockedCount(targetChars.length);
        isAnimatingRef.current = false;
        rafRef.current = null;
        return;
      }

      if (timestamp - lastTick >= frameInterval) {
        lastTick = timestamp;
        setLockedCount(nextLocked);
        setDisplayChars(
          targetChars.map((ch, idx) => {
            if (ch === " " || idx < nextLocked) return ch;
            return getScrambleGlyph(ch);
          })
        );
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [duration, text]);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      runScramble();
    }, delay);

    return () => {
      clearTimeout(startTimer);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      isAnimatingRef.current = false;
    };
  }, [delay, runScramble]);

  return (
    <span
      onMouseEnter={runScramble}
      className="inline-block cursor-default"
      aria-label={text}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {displayChars.map((char, idx) => (
          <span
            key={idx}
            className={
              char !== " " && idx >= lockedCount
                ? "text-glacier-bright/90"
                : undefined
            }
          >
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}

// Micro-counter utility
function CountUp({ end, duration = 1200, suffix = "" }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let rafId: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const progressPercent = Math.min(progress / duration, 1);

      // Easing out quadratic
      const easedPercent = progressPercent * (2 - progressPercent);
      setCount(Math.floor(easedPercent * end));

      if (progress < duration) {
        rafId = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    // Delay start to sync with loading screen finish
    const startDelay = setTimeout(() => {
      rafId = requestAnimationFrame(animate);
    }, 850);

    return () => {
      clearTimeout(startDelay);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [end, duration]);

  return <span className="font-bebas tabular-nums text-alpenglow-amber">{count.toLocaleString()}{suffix}</span>;
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let isHeroVisible = true;
    let isPageVisible = !document.hidden;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize, { passive: true });

    interface SnowParticle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      isWarm: boolean;
    }

    const isMobile = width < 768 || window.matchMedia("(pointer: coarse)").matches;
    const particleCount = isMobile ? 45 : Math.min(Math.floor(width / 14), 110);
    const particles: SnowParticle[] = Array.from({ length: particleCount }, () => {
      const size = Math.random() * 3.0 + 1.0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size,
        speedX: (Math.random() * 1.4 + 0.5) * (size * 0.4),
        speedY: (Math.random() * 1.1 + 0.8) * (size * 0.5),
        isWarm: Math.random() > 0.6,
      };
    });

    const draw = () => {
      if (!isHeroVisible || !isPageVisible) {
        animationId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Update positions & batch draw into 2 path fills (ice white + alpenglow rose)
      ctx.fillStyle = "rgba(244, 247, 250, 0.5)";
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x > width) {
          p.x = 0;
          p.y = Math.random() * height;
        }
        if (p.y > height) {
          p.y = 0;
          p.x = Math.random() * width;
        }
        if (!p.isWarm) {
          ctx.moveTo(p.x + p.size, p.y);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      ctx.fillStyle = "rgba(217, 122, 108, 0.48)";
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isWarm) {
          ctx.moveTo(p.x + p.size, p.y);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      animationId = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!animationId && isHeroVisible && isPageVisible) {
        animationId = requestAnimationFrame(draw);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
        if (isHeroVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    observer.observe(section);

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    startLoop();

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  const handleScrollDown = () => {
    const nextSection = document.getElementById("explorer");
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Text variants
  const titleContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.85 }
    }
  };

  const textRow = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.0, ease: EASE_CINEMATIC }
    }
  };

  return (
    <section ref={sectionRef} id="hero" className="relative w-full min-h-[100dvh] overflow-hidden flex flex-col justify-between">
      {/* Live Cinematic 3D Mountain Range */}
      <HeroMountains />

      {/* Cinematic Gradient Overlays to preserve text readability */}
      {/* Left to right dark wash for the left-aligned hero copy */}
      <div className="absolute inset-0 bg-gradient-to-r from-night-sky via-night-sky/75 to-night-sky/20 sm:to-transparent opacity-95 pointer-events-none" />
      {/* Bottom to top gradient wash for the ticker and scroll cue readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-night-sky via-night-sky/45 to-transparent opacity-90 pointer-events-none" />

      {/* Background Canvas (Drifting snowflakes) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover pointer-events-none" />

      {/* Film Grain & Vignette layer */}
      <div className="absolute inset-0 bg-radial-vignette opacity-60 pointer-events-none" />

      {/* Empty Top Space for Navbar spacer */}
      <div className="h-20 sm:h-24 shrink-0" />

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full flex-grow flex flex-col justify-center py-4">
        <motion.div
          variants={titleContainer}
          initial="hidden"
          animate="visible"
          className="space-y-3 sm:space-y-4 md:space-y-6"
        >
          {/* Eyebrow Label */}
          <motion.p
            variants={textRow}
            className="text-[11px] sm:text-xs md:text-sm font-sans tracking-[0.22em] sm:tracking-[0.4em] text-glacier-bright uppercase font-medium"
          >
            HIMALAYA &amp; KARAKORAM EXPEDITIONS
          </motion.p>

          {/* Main Cinematic Headline */}
          <motion.h1
            variants={textRow}
            className="font-bebas text-[2.75rem] sm:text-6xl md:text-8xl tracking-wider leading-[1.03] text-ice"
          >
            <ScrambledText text="14 PEAKS" />.<br />
            ONE PLANET.<br />
            THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-alpenglow-amber via-alpenglow-rose to-glacier-bright">ROOF OF THE WORLD</span>.
          </motion.h1>

          {/* Editorial Subtitle */}
          <motion.p
            variants={textRow}
            className="max-w-xl text-sm md:text-base text-ice/65 font-sans font-light leading-relaxed pt-1 sm:pt-2"
          >
            A visual documentation of the Earth&apos;s fourteen independent summits exceeding 8,000 meters. Explore the raw beauty, history, and hazards of climbing in the dead zone.
          </motion.p>

          {/* Nims Dai Tribute Epigraph */}
          <motion.blockquote
            variants={textRow}
            className="max-w-lg pl-3.5 sm:pl-4 border-l-2 border-alpenglow-amber/60 pt-0.5 space-y-1"
          >
            <p className="text-xs sm:text-sm text-ice/80 italic font-sans font-light leading-relaxed">
              &ldquo;I was told that my plan was impossible. So I decided to name it Project Possible.&rdquo;
            </p>
            <footer className="text-[10px] font-sans tracking-[0.2em] text-alpenglow-amber/85 uppercase">
              — Nirmal &ldquo;Nimsdai&rdquo; Purja · 14 Peaks
            </footer>
          </motion.blockquote>
        </motion.div>
      </div>

      {/* Bottom Ticker & Scroll Cue */}
      <div className="relative z-10 w-full bg-gradient-to-t from-night-sky via-night-sky/85 to-transparent pb-6 pt-8 sm:pb-10 sm:pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-8">

          {/* Live Micro-Stat Ticker */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.15, duration: 0.85, ease: EASE_CINEMATIC }}
            className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-8 md:space-x-12 md:gap-x-0"
          >
            <div className="space-y-0.5 sm:space-y-1">
              <p className="text-[9px] sm:text-[10px] font-sans tracking-widest text-ice/40 uppercase">SUMMITS</p>
              <p className="text-xl sm:text-2xl font-bebas tracking-wide text-ice">
                <CountUp end={14} />
              </p>
            </div>
            <div className="hidden md:block w-[1px] h-8 bg-white/10" />
            <div className="space-y-0.5 sm:space-y-1">
              <p className="text-[9px] sm:text-[10px] font-sans tracking-widest text-ice/40 uppercase">ALTITUDE APEX</p>
              <p className="text-xl sm:text-2xl font-bebas tracking-wide text-ice">
                <CountUp end={8848} suffix="m" />
              </p>
            </div>
            <div className="hidden md:block w-[1px] h-8 bg-white/10" />
            <div className="space-y-0.5 sm:space-y-1">
              <p className="text-[9px] sm:text-[10px] font-sans tracking-widest text-ice/40 uppercase">COUNTRIES</p>
              <p className="text-xl sm:text-2xl font-bebas tracking-wide text-ice">
                <CountUp end={4} />
              </p>
            </div>
          </motion.div>

          {/* Animated Scroll Cue */}
          <motion.button
            onClick={handleScrollDown}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 1.35,
              duration: 0.7,
              y: {
                repeat: Infinity,
                repeatType: "reverse",
                duration: 1.0,
                ease: "easeInOut"
              }
            }}
            className="self-center md:self-end flex flex-col items-center space-y-1.5 sm:space-y-2 py-2 px-4 text-ice/50 hover:text-alpenglow-amber transition-colors duration-300 focus:outline-none touch-manipulation"
          >
            <span className="text-[10px] font-sans tracking-[0.2em] uppercase font-light">BEGIN EXPEDITION</span>
            <ChevronDown className="w-5 h-5" />
          </motion.button>

        </div>
      </div>
    </section>
  );
}
