"use client";

import { Compass, ArrowUp } from "lucide-react";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-night-surface border-t border-white/5 pt-16 sm:pt-20 md:pt-24 pb-10 sm:pb-12 mt-12 md:mt-20">
      {/* Dynamic double-layered SVG peak ridges at top of footer */}
      <div className="absolute top-0 left-0 right-0 h-12 sm:h-20 md:h-24 overflow-hidden pointer-events-none -translate-y-[99%]">
        <svg
          viewBox="0 0 1440 120"
          className="w-full h-full fill-night-surface stroke-white/5 stroke-[0.5px]"
          preserveAspectRatio="none"
        >
          {/* Back ridge - darker, slower slope */}
          <path
            d="M0,120 L180,90 L420,110 L680,60 L920,100 L1180,75 L1320,105 L1440,95 L1440,120 L0,120 Z"
            fill="#0F1424"
            opacity="0.5"
          />
          {/* Front ridge - matches night-surface */}
          <path
            d="M0,120 L100,100 L250,70 L480,105 L620,55 L810,115 L980,80 L1150,110 L1280,65 L1440,100 L1440,120 L0,120 Z"
            fill="#111827"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-center relative z-10">
        {/* Quote Block */}
        <div className="md:col-span-2 space-y-5">
          <div className="space-y-1.5">
            <p className="font-bebas text-lg tracking-widest text-alpenglow-amber">
              &ldquo;Don&apos;t be afraid to dream big. It doesn&apos;t matter where you come from.&rdquo;
            </p>
            <span className="block text-xs text-alpenglow-rose uppercase tracking-widest font-sans">
              — Nirmal &ldquo;Nimsdai&rdquo; Purja · 14 Peaks: Nothing Is Impossible
            </span>
          </div>

          <p className="text-sm text-ice/50 max-w-lg leading-relaxed font-sans font-light italic pt-3 border-t border-white/5">
            &ldquo;The mountains are not stadiums where I satisfy my ambition to achieve, they are the cathedrals where I practice my religion.&rdquo;
            <span className="block mt-2 not-italic font-normal text-xs text-glacier-bright uppercase tracking-widest">
              — Reinhold Messner
            </span>
          </p>
        </div>

        {/* Branding & Back to Top */}
        <div className="flex flex-col md:items-end space-y-6">
          <div className="flex items-center space-x-3 text-ice">
            <Compass className="w-5 h-5 text-alpenglow-rose" />
            <span className="font-bebas text-xl tracking-[0.2em]">14 PEAKS</span>
          </div>

          <p className="text-xs text-ice/35 font-sans tracking-wider md:text-right">
            A tribute inspired by Netflix&apos;s <span className="text-ice/60">14 Peaks: Nothing Is Impossible</span>. Built with Next.js, Framer Motion, and Three.js.
          </p>

          <button
            onClick={scrollToTop}
            className="flex items-center space-x-2 py-2 text-xs font-sans tracking-widest text-ice/60 hover:text-alpenglow-amber transition-colors duration-300 group focus:outline-none touch-manipulation"
          >
            <span>ASCEND TO APEX</span>
            <ArrowUp className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 md:mt-16 pt-6 sm:pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-3 text-[10px] text-ice/30 tracking-widest font-sans uppercase">
        <p>© 2026 14 Peaks. All peak data sourced from historical expedition archives.</p>
        <p className="text-ice/45">
          Made by <span className="text-alpenglow-amber font-semibold">SOMENDRA NARAYAN KUSHWAHA</span>
        </p>
      </div>
    </footer>
  );
}
