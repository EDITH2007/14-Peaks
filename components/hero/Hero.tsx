"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { EASE_CINEMATIC } from "@/lib/animations";

// Micro-counter utility
function CountUp({ end, duration = 1500, suffix = "" }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const progressPercent = Math.min(progress / duration, 1);
      
      // Easing out quadratic
      const easedPercent = progressPercent * (2 - progressPercent);
      setCount(Math.floor(easedPercent * end));

      if (progress < duration) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    // Delay start to sync with loading screen finish
    const startDelay = setTimeout(() => {
      requestAnimationFrame(animate);
    }, 1800);

    return () => clearTimeout(startDelay);
  }, [end, duration]);

  return <span className="font-bebas tabular-nums text-alpenglow-amber">{count.toLocaleString()}{suffix}</span>;
}

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Responsive resize
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particle class
    class SnowParticle {
      x = Math.random() * width;
      y = Math.random() * height;
      size = Math.random() * 1.5 + 0.5;
      speedX = Math.random() * 2 + 1.5; // Wind blowing rightwards
      speedY = Math.random() * 1 + 0.5;  // Drifting down
      opacity = Math.random() * 0.5 + 0.2;

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Reset if particles blow off-screen
        if (this.x > width) {
          this.x = 0;
          this.y = Math.random() * height;
        }
        if (this.y > height) {
          this.y = 0;
          this.x = Math.random() * width;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // Blend glacier blue and alpenglow rose/gold into snow dust
        const isWarm = Math.random() > 0.6;
        ctx.fillStyle = isWarm 
          ? `rgba(217, 122, 108, ${this.opacity})` // alpenglow rose
          : `rgba(244, 247, 250, ${this.opacity})`; // ice white
        ctx.fill();
      }
    }

    const particles: SnowParticle[] = [];
    const particleCount = Math.min(Math.floor(width / 12), 120); // Scale count with screen size
    for (let i = 0; i < particleCount; i++) {
      particles.push(new SnowParticle());
    }

    // Animation Loop
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Render static gradient background in Canvas for performance
      const grad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        Math.max(width, height)
      );
      grad.addColorStop(0, "#101625"); // Deep navy blue-violet
      grad.addColorStop(0.5, "#0B0F1A"); // Deep night sky
      grad.addColorStop(1, "#070a12");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm sun-ray spotlight background
      const sunSpot = ctx.createRadialGradient(
        width * 0.8,
        height * 0.2,
        50,
        width * 0.8,
        height * 0.2,
        500
      );
      sunSpot.addColorStop(0, "rgba(232, 167, 92, 0.04)"); // alpenglow amber
      sunSpot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sunSpot;
      ctx.fillRect(0, 0, width, height);

      // Update and draw particles
      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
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
      transition: { staggerChildren: 0.15, delayChildren: 1.9 }
    }
  };

  const textRow = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: EASE_CINEMATIC }
    }
  };

  return (
    <section id="hero" className="relative w-full h-screen overflow-hidden flex flex-col justify-between">
      {/* Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />

      {/* Film Grain & Vignette layer */}
      <div className="absolute inset-0 bg-radial-vignette opacity-60 pointer-events-none" />

      {/* Empty Top Space for Navbar spacer */}
      <div className="h-24" />

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full flex-grow flex flex-col justify-center">
        <motion.div
          variants={titleContainer}
          initial="hidden"
          animate="visible"
          className="space-y-4 md:space-y-6"
        >
          {/* Eyebrow Label */}
          <motion.p 
            variants={textRow}
            className="text-xs md:text-sm font-sans tracking-[0.4em] text-glacier-bright uppercase font-medium"
          >
            HIMALAYA & KARAKORAM EXPEDITIONS
          </motion.p>

          {/* Main Cinematic Headline */}
          <motion.h1 
            variants={textRow}
            className="font-bebas text-5xl md:text-8xl tracking-wider leading-[1.05] text-ice"
          >
            14 PEAKS.<br />
            ONE PLANET.<br />
            THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-alpenglow-amber via-alpenglow-rose to-glacier-bright">ROOF OF THE WORLD</span>.
          </motion.h1>

          {/* Editorial Subtitle */}
          <motion.p 
            variants={textRow}
            className="max-w-xl text-sm md:text-base text-ice/60 font-sans font-light leading-relaxed pt-2"
          >
            A visual documentation of the Earth&apos;s fourteen independent summits exceeding 8,000 meters. Explore the raw beauty, history, and hazards of climbing in the dead zone.
          </motion.p>
        </motion.div>
      </div>

      {/* Bottom Ticker & Scroll Cue */}
      <div className="relative z-10 w-full bg-gradient-to-t from-night-sky via-night-sky/80 to-transparent pb-10 pt-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-8">
          
          {/* Live Micro-Stat Ticker */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2.5, duration: 1.0, ease: EASE_CINEMATIC }}
            className="flex items-center space-x-12"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-sans tracking-widest text-ice/40 uppercase">SUMMITS</p>
              <p className="text-2xl font-bebas tracking-wide text-ice">
                <CountUp end={14} />
              </p>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="space-y-1">
              <p className="text-[10px] font-sans tracking-widest text-ice/40 uppercase">ALTITUDE APEX</p>
              <p className="text-2xl font-bebas tracking-wide text-ice">
                <CountUp end={8848} suffix="m" />
              </p>
            </div>
            <div className="w-[1px] h-8 bg-white/10" />
            <div className="space-y-1">
              <p className="text-[10px] font-sans tracking-widest text-ice/40 uppercase">SPANNING COUNTRIES</p>
              <p className="text-2xl font-bebas tracking-wide text-ice">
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
              delay: 2.8, 
              duration: 0.8,
              y: {
                repeat: Infinity,
                repeatType: "reverse",
                duration: 1.0,
                ease: "easeInOut"
              }
            }}
            className="self-center md:self-end flex flex-col items-center space-y-2 text-ice/40 hover:text-alpenglow-amber transition-colors duration-300 focus:outline-none"
          >
            <span className="text-[10px] font-sans tracking-[0.2em] uppercase font-light">BEGIN EXPEDITION</span>
            <ChevronDown className="w-5 h-5" />
          </motion.button>

        </div>
      </div>
    </section>
  );
}
