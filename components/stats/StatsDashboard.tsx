"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, motion } from "framer-motion";
import { Skull, Mountain, Calendar, Compass } from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";

function InViewCounter({ end, duration = 1500, suffix = "" }: { end: number; duration?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px -10% 0px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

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

    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref} className="font-bebas tabular-nums">{count.toLocaleString()}{suffix}</span>;
}

export default function StatsDashboard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-40px 0px" });

  const stats = [
    {
      icon: <Mountain className="w-5 h-5 text-glacier-bright" />,
      title: "Death Zone Entry",
      value: 8000,
      suffix: "m",
      description: "The altitude boundary where oxygen levels are insufficient to sustain human life over extended periods.",
    },
    {
      icon: <Skull className="w-5 h-5 text-risk" />,
      title: "Highest Risk Apex",
      value: 32,
      suffix: "%",
      description: "Historical fatality-to-summit ratio on Annapurna I, statistically the most dangerous of the 14 giants.",
    },
    {
      icon: <Calendar className="w-5 h-5 text-alpenglow-rose" />,
      title: "Golden Era Start",
      value: 1950,
      suffix: "",
      description: "The year Maurice Herzog and Louis Lachenal conquered Annapurna I, marking the first successful 8,000er ascent.",
    },
    {
      icon: <Compass className="w-5 h-5 text-alpenglow-amber" />,
      title: "Independent Giants",
      value: 14,
      suffix: "",
      description: "The exact number of peaks recognized globally whose summits rise above the legendary 8,000m threshold.",
    },
  ];

  return (
    <section id="stats-dashboard" className="relative py-16 md:py-24 bg-night-sky overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] rounded-full bg-glacier-deep/5 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <motion.div
          ref={containerRef}
          variants={staggerContainer(0.15, 0.1)}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-lg flex flex-col justify-between space-y-5 sm:space-y-6"
            >
              {/* Header Icon + Label */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-sans tracking-[0.25em] text-ice/40 uppercase font-medium">
                  {stat.title}
                </span>
                <div className="p-2 bg-white/[0.02] border border-white/5 rounded">
                  {stat.icon}
                </div>
              </div>

              {/* Stat Value */}
              <div className="space-y-1">
                <span className="text-5xl md:text-6xl font-bebas tracking-wide text-ice">
                  <InViewCounter end={stat.value} suffix={stat.suffix} />
                </span>
              </div>

              {/* Stat Explanation */}
              <p className="text-xs text-ice/50 font-sans leading-relaxed font-light">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Nims Dai Editorial Quote Interlude */}
        <motion.blockquote
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-12 md:mt-16 pt-8 border-t border-white/5 flex flex-col items-center text-center space-y-2.5 max-w-2xl mx-auto"
        >
          <p className="text-sm sm:text-base text-ice/75 italic font-sans font-light leading-relaxed">
            &ldquo;On the summit, your soul becomes part of the mountain. It makes you feel alive.&rdquo;
          </p>
          <footer className="text-[10px] font-sans tracking-[0.25em] text-glacier-bright/80 uppercase">
            — Nirmal &ldquo;Nimsdai&rdquo; Purja
          </footer>
        </motion.blockquote>
      </div>
    </section>
  );
}
