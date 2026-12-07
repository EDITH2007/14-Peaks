"use client";

import { useRef, useMemo } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { peaks } from "@/data/peaks";
import { Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_CINEMATIC } from "@/lib/animations";

export default function AscentTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Sort peaks chronologically by first ascent year
  const chronologicalPeaks = useMemo(() => {
    return [...peaks].sort((a, b) => a.firstAscent.year - b.firstAscent.year);
  }, []);

  // Track scroll position of timeline container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 60%", "end 80%"],
  });

  // Smooth out scroll progress values
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <section id="timeline" className="py-16 md:py-24 bg-night-sky border-t border-white/5 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(217,122,108,0.02),transparent_50%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Header */}
        <div className="space-y-3 sm:space-y-4 mb-12 md:mb-20 text-center">
          <p className="text-xs font-sans tracking-[0.25em] sm:tracking-[0.4em] text-alpenglow-rose uppercase font-medium">
            HISTORICAL LOG
          </p>
          <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-ice uppercase">
            Conquering the Giants
          </h2>
          <p className="text-sm text-ice/50 font-sans max-w-xl mx-auto font-light">
            A chronological timeline of the first successful human ascents of the world&apos;s 14 eight-thousanders, spanning from the historic 1950 French expedition of Annapurna to the 1964 scaling of Shishapangma.
          </p>
        </div>

        {/* Timeline body */}
        <div ref={containerRef} className="relative max-w-5xl mx-auto pt-4 sm:pt-8">

          {/* Vertical Track Line (Background track) */}
          <div className="absolute left-3.5 sm:left-4 md:left-1/2 top-0 bottom-0 w-[1.5px] bg-white/5 -translate-x-1/2 pointer-events-none" />

          {/* Scrolling Glow Progress Line */}
          <motion.div
            className="absolute left-3.5 sm:left-4 md:left-1/2 top-0 bottom-0 w-[1.5px] bg-gradient-to-b from-alpenglow-rose via-alpenglow-amber to-glacier-bright -translate-x-1/2 origin-top pointer-events-none shadow-[0_0_15px_rgba(232,167,92,0.4)]"
            style={{
              scaleY,
              height: "100%"
            }}
          />

          {/* Timeline Nodes */}
          <div className="space-y-8 sm:space-y-12 md:space-y-20 relative">
            {chronologicalPeaks.map((peak, index) => {
              const isEven = index % 2 === 0;

              return (
                <div
                  key={peak.id}
                  className={cn(
                    "flex flex-col md:flex-row items-start relative w-full",
                    isEven ? "md:justify-start" : "md:justify-end"
                  )}
                >

                  {/* Glowing Node Dot on the Center Line */}
                  <div className="absolute left-3.5 sm:left-4 md:left-1/2 top-8 md:top-1/2 w-3.5 h-3.5 rounded-full border-2 border-night-sky bg-ice/20 shadow-md -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-300 group-hover:scale-125">
                    {/* Inner glowing dot */}
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0.5 }}
                      whileInView={{ scale: 1.2, opacity: 1 }}
                      viewport={{ once: true, margin: "-40px" }}
                      className="absolute inset-0.5 rounded-full bg-gradient-to-r from-alpenglow-rose to-alpenglow-amber"
                    />
                  </div>

                  {/* Card Container (Takes roughly 45% width on desktop) */}
                  <motion.div
                    initial={{ opacity: 0, x: isEven ? -24 : 24, y: 15 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
                    className={cn(
                      "w-full md:w-[45%] pl-9 sm:pl-10 md:pl-0",
                      isEven ? "md:pr-12 md:text-right" : "md:pl-12 md:text-left"
                    )}
                  >
                    {/* Main Timeline Card */}
                    <div className="glass-panel glass-panel-hover p-5 sm:p-6 rounded-lg relative overflow-hidden group">

                      {/* Accent Corner Line */}
                      <div className="absolute top-0 right-0 w-8 h-[1px] bg-alpenglow-amber/30" />
                      <div className="absolute top-0 right-0 w-[1px] h-8 bg-alpenglow-amber/30" />

                      {/* Year Indicator */}
                      <span className="font-bebas text-5xl md:text-6xl text-white/[0.03] group-hover:text-white/[0.06] transition-colors duration-500 absolute top-2 right-4 pointer-events-none select-none">
                        {peak.firstAscent.year}
                      </span>

                      {/* Title Group */}
                      <div className="space-y-1.5 mb-4">
                        <div className={cn(
                          "flex items-center space-x-2 text-[10px] font-sans tracking-widest text-ice/40 uppercase",
                          isEven ? "md:justify-end" : "md:justify-start"
                        )}>
                          <Calendar className="w-3 h-3 text-alpenglow-rose" />
                          <span>FIRST ASCENT IN {peak.firstAscent.year}</span>
                        </div>
                        <h4 className="font-bebas text-2xl tracking-wider text-ice group-hover:text-alpenglow-amber transition-colors duration-300">
                          {peak.name}
                        </h4>
                        <p className="text-[10px] font-sans tracking-widest text-glacier-bright uppercase">
                          {peak.location.countries.join(" · ")}
                        </p>
                      </div>

                      {/* Expedition Summary Text */}
                      <p className="text-xs text-ice/60 leading-relaxed font-sans font-light mb-6">
                        {peak.firstAscent.expedition}
                      </p>

                      {/* Climbers List */}
                      <div className={cn(
                        "border-t border-white/5 pt-4 space-y-2",
                        isEven ? "md:items-end" : "md:items-start"
                      )}>
                        <p className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">Summiteers</p>
                        <div className={cn(
                          "flex flex-wrap gap-2",
                          isEven ? "md:justify-end" : "md:justify-start"
                        )}>
                          {peak.firstAscent.climbers.map((climber, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 bg-white/[0.02] border border-white/5 rounded text-[10px] text-ice/80 font-sans tracking-wider flex items-center space-x-1.5"
                            >
                              <User className="w-2.5 h-2.5 text-alpenglow-rose" />
                              <span>{climber}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  </motion.div>

                  {/* Centered Year Banner for desktop */}
                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 justify-center items-center pointer-events-none">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 0.15, scale: 1 }}
                      viewport={{ once: true }}
                      className="font-bebas text-4xl text-ice tracking-widest px-3 py-1 bg-night-sky border border-white/5 rounded"
                    >
                      {peak.firstAscent.year}
                    </motion.div>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* 2019 Project Possible Epilogue Tribute */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
          className="max-w-3xl mx-auto mt-14 sm:mt-20"
        >
          <div className="glass-panel p-6 sm:p-8 md:p-10 rounded-lg relative overflow-hidden text-center space-y-4 border-alpenglow-amber/20">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-alpenglow-amber/50 to-transparent" />
            <p className="text-[10px] font-sans tracking-[0.3em] text-alpenglow-rose uppercase font-medium">
              2019 · PROJECT POSSIBLE · TRIBUTE TO NIMS DAI
            </p>
            <h3 className="font-bebas text-3xl md:text-4xl tracking-wider text-ice uppercase">
              All 14 Peaks in 6 Months &amp; 6 Days
            </h3>
            <p className="text-xs sm:text-sm text-ice/60 font-sans font-light leading-relaxed max-w-xl mx-auto">
              What took pioneers fourteen years across separate expeditions, Nirmal &ldquo;Nimsdai&rdquo; Purja and his Nepali team conquered in 189 days—redefining human possibility in the death zone.
            </p>
            <blockquote className="pt-3 border-t border-white/5 space-y-1.5">
              <p className="font-bebas text-2xl sm:text-3xl tracking-wider text-alpenglow-amber">
                &ldquo;Giving up is not in the blood, sir.&rdquo;
              </p>
              <footer className="text-[10px] font-sans tracking-[0.25em] text-glacier-bright uppercase">
                — Nirmal &ldquo;Nimsdai&rdquo; Purja · 14 Peaks: Nothing Is Impossible
              </footer>
            </blockquote>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
