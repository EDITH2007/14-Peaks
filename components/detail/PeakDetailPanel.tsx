"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ArrowLeft, X, MapPin, Compass, Trophy, Check, ArrowRightLeft, Sun, Wind, Snowflake, Cloud, CloudSnow } from "lucide-react";
import { Peak } from "@/data/peaks";
import { formatHeight } from "@/lib/utils";
import { EASE_CINEMATIC } from "@/lib/animations";
import { getPeakWeather } from "@/lib/weather";

// Dynamic Weather Icon helper component
const WeatherIcon = ({ condition, className }: { condition: string; className?: string }) => {
  const w = condition.toLowerCase();
  if (w.includes("blizzard")) return <CloudSnow className={className} />;
  if (w.includes("snow")) return <Snowflake className={className} />;
  if (w.includes("fog")) return <Cloud className={className} />;
  if (w.includes("wind") || w.includes("gale")) return <Wind className={className} />;
  return <Sun className={className} />;
};

interface PeakDetailPanelProps {
  peak: Peak | null;
  onClose: () => void;
  onCompare: (peakId: string) => void;
}

export default function PeakDetailPanel({ peak, onClose, onCompare }: PeakDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Prevent background scrolling when panel is open
  useEffect(() => {
    if (peak) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [peak]);

  if (!peak) return null;

  const weather = getPeakWeather(peak.id, peak.heightMeters);

  // SVG Gauge calculations
  // Difficulty gauge (1-5 scale)
  const diffPercent = (peak.difficulty / 5) * 100;
  const diffStrokeDash = (diffPercent / 100) * 220; // 220 is circumference of r=35 circle

  // Fatality gauge (0% - 40% max scale for visual contrast)
  const maxFatalityScale = 40;
  const fatalityPercent = Math.min((peak.fatalityRatePercent / maxFatalityScale) * 100, 100);
  const fatalityStrokeDash = (fatalityPercent / 100) * 220;

  const handleCompareClick = () => {
    onCompare(peak.id);
    onClose();
    // Smooth scroll to comparison
    setTimeout(() => {
      const el = document.getElementById("comparison");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const content = (
    <div className="fixed inset-0 z-[60] flex justify-end">

      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#070a12]/80 backdrop-blur-md cursor-pointer"
      />

      {/* Sliding Panel */}
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${peak.name} details`}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
        className="relative w-full max-w-4xl h-[100dvh] bg-[#0F1424] border-l border-white/5 shadow-2xl flex flex-col z-10 overflow-hidden"
      >
        {/* Glowing gradient side border */}
        <div className="absolute top-0 bottom-0 left-0 w-[1px] bg-gradient-to-b from-alpenglow-rose/50 via-alpenglow-amber/20 to-transparent pointer-events-none" />

        {/* Sticky Top Bar with Back & Close Controls (Desktop + Mobile) */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-8 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] border-b border-white/10 bg-[#0F1424]/95 backdrop-blur-md z-30">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to main page"
            className="group inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-full border border-white/15 hover:border-alpenglow-amber/70 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-sans tracking-[0.18em] uppercase text-ice/90 hover:text-alpenglow-amber transition-all duration-300 focus:outline-none touch-manipulation active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5" />
            <span>Back to Main</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-[10px] font-sans tracking-[0.25em] text-ice/45 uppercase">
              Rank #{peak.rank.toString().padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close peak details"
              className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-white/15 hover:border-alpenglow-amber hover:text-alpenglow-amber bg-white/[0.03] transition-colors focus:outline-none touch-manipulation active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div className="flex-grow overflow-y-auto no-scrollbar p-4 sm:p-8 md:p-12 pb-[max(2.5rem,env(safe-area-inset-bottom))] space-y-8 sm:space-y-12">

          {/* Header Block */}
          <div className="space-y-3 sm:space-y-4 pt-2 sm:pt-0">
              <div className="flex items-center space-x-2.5 sm:space-x-3 text-[10px] font-sans tracking-[0.2em] sm:tracking-[0.25em] text-glacier-bright uppercase">
                <MapPin className="w-3.5 h-3.5 text-alpenglow-rose shrink-0" />
                <span>{peak.rangeName} · {peak.location.countries.join(" & ")}</span>
              </div>
              <h1 className="font-bebas text-4xl sm:text-5xl md:text-7xl tracking-wider text-ice uppercase leading-none">
                {peak.name}
              </h1>
              {peak.nickname && (
                <p className="text-sm font-sans tracking-[0.1em] text-alpenglow-amber font-light italic">
                  &ldquo;{peak.nickname}&rdquo;
                </p>
              )}
              <div className="h-[1px] bg-gradient-to-r from-white/10 to-transparent w-full" />
            </div>

            {/* Main Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 sm:gap-12 items-start">

              {/* Left Content Area (Geography, Description, Facts - 3 cols) */}
              <div className="lg:col-span-3 space-y-8 sm:space-y-10">

                {/* Description */}
                <div className="space-y-3">
                  <h3 className="text-xs font-sans tracking-widest text-ice/40 uppercase font-medium">Overview</h3>
                  <p className="text-sm text-ice/70 font-sans leading-relaxed font-light">
                    {peak.description}
                  </p>
                </div>

                {/* Geography stats strip */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 bg-white/[0.01] border border-white/5 p-4 sm:p-6 rounded">
                  <div className="space-y-1">
                    <span className="text-[10px] font-sans text-ice/30 uppercase tracking-wider block">METERS</span>
                    <span className="font-bebas text-2xl text-ice tracking-wider">{formatHeight(peak.heightMeters)}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-sans text-ice/30 uppercase tracking-wider block">FEET</span>
                    <span className="font-bebas text-2xl text-ice tracking-wider">{peak.heightFeet.toLocaleString()}ft</span>
                  </div>
                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <span className="text-[10px] font-sans text-ice/30 uppercase tracking-wider block">PROMINENCE</span>
                    <span className="font-bebas text-2xl text-ice tracking-wider">{peak.prominence}m</span>
                  </div>
                </div>

                {/* Notable Facts */}
                <div className="space-y-4">
                  <h3 className="text-xs font-sans tracking-widest text-ice/40 uppercase font-medium">Historical &amp; Geological Profile</h3>
                  <div className="space-y-3">
                    {peak.notableFacts.map((fact, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-start space-x-3 text-xs text-ice/60 font-sans font-light leading-relaxed"
                      >
                        <div className="p-1 border border-alpenglow-rose/20 rounded bg-white/[0.01] text-alpenglow-rose shrink-0 mt-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                        <span>{fact}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Geography Map Coordinates */}
                <div className="space-y-3">
                  <h3 className="text-xs font-sans tracking-widest text-ice/40 uppercase font-medium">COORDINATES</h3>
                  <div className="flex items-start sm:items-center space-x-3 text-[11px] sm:text-xs text-ice/60 font-sans font-mono bg-white/[0.01] border border-white/5 px-3.5 sm:px-4 py-3 rounded">
                    <Compass className="w-4 h-4 text-glacier-bright shrink-0 mt-0.5 sm:mt-0" />
                    <span className="break-words">LATITUDE: {peak.location.coordinates.lat.toFixed(4)}° N · LONGITUDE: {peak.location.coordinates.lng.toFixed(4)}° E</span>
                  </div>
                </div>

              </div>

              {/* Right Sidebar Area (Gauges & Ascent History - 2 cols) */}
              <div className="lg:col-span-2 space-y-8 sm:space-y-10">

                {/* Summit Weather Station Widget */}
                <div className="bg-white/[0.01] border border-white/5 p-4 sm:p-6 rounded space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle,rgba(111,184,217,0.04)_0%,transparent_70%)] pointer-events-none" />

                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <h4 className="text-[10px] font-sans tracking-[0.2em] text-ice/40 uppercase font-medium">SUMMIT WEATHER STATION</h4>
                    <span className="flex items-center space-x-1.5 text-[8px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest font-sans font-bold">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      <span>LIVE</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-white/[0.02] border border-white/10 rounded-lg text-alpenglow-amber">
                        <WeatherIcon condition={weather.condition} className="w-8 h-8" />
                      </div>
                      <div>
                        <div className="text-3xl font-bebas text-ice tracking-wider leading-none">
                          {weather.tempC}°C <span className="text-sm text-ice/40 font-sans">/ {weather.tempF}°F</span>
                        </div>
                        <div className="text-xs text-ice/85 font-sans tracking-wide mt-1 uppercase font-medium">
                          {weather.condition}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 text-[10px] font-sans">
                    <div className="space-y-1">
                      <span className="text-ice/30 uppercase tracking-wider block">WIND SPEED</span>
                      <span className="text-ice/80 font-medium font-mono">{weather.windSpeedKmH} km/h</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-ice/30 uppercase tracking-wider block">WIND CHILL</span>
                      <span className="text-ice/80 font-medium font-mono">{weather.feelsLikeC}°C</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-ice/30 uppercase tracking-wider block">BAROMETRIC PRESSURE</span>
                      <span className="text-ice/80 font-medium font-mono">{weather.pressureHPa} hPa</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-ice/30 uppercase tracking-wider block">OXYGEN LEVEL</span>
                      <span className="text-risk font-semibold uppercase">Thin Air (Death Zone)</span>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-3">
                    <p className="text-[10px] text-ice/50 leading-relaxed font-sans font-light italic">
                      {weather.statusDescription}
                    </p>
                  </div>
                </div>

                {/* SVG Radial gauges */}
                <div className="grid grid-cols-2 gap-4 sm:gap-6 bg-white/[0.01] border border-white/5 p-4 sm:p-6 rounded">

                  {/* Technical Difficulty Circle */}
                  <div className="flex flex-col items-center text-center space-y-3">
                    <span className="text-[10px] font-sans text-ice/30 uppercase tracking-widest">DIFFICULTY</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
                        {/* Background track circle */}
                        <circle cx="48" cy="48" r="35" className="fill-none stroke-white/5 stroke-2" />
                        {/* Glowing progress circle */}
                        <motion.circle
                          cx="48"
                          cy="48"
                          r="35"
                          className="fill-none stroke-alpenglow-amber stroke-2"
                          strokeLinecap="round"
                          initial={{ strokeDasharray: "0 220" }}
                          animate={{ strokeDasharray: `${diffStrokeDash} 220` }}
                          transition={{ duration: 1.2, ease: "easeOut" }}
                        />
                      </svg>
                      {/* Central label */}
                      <span className="absolute font-bebas text-3xl text-alpenglow-amber tracking-wider">
                        {peak.difficulty}<span className="text-xs text-ice/40 font-sans font-light">/5</span>
                      </span>
                    </div>
                    <span className="text-[9px] font-sans font-bold tracking-widest text-ice/50">
                      {peak.difficulty === 5 ? "EXTREME TECHNICAL" : peak.difficulty === 4 ? "HIGH TECHNICAL" : peak.difficulty === 3 ? "MODERATE TECHNICAL" : peak.difficulty === 2 ? "MODERATE" : "EASY WALK-UP"}
                    </span>
                  </div>

                  {/* Fatality Rate Circle */}
                  <div className="flex flex-col items-center text-center space-y-3">
                    <span className="text-[10px] font-sans text-ice/30 uppercase tracking-widest">FATALITY RATE</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
                        <circle cx="48" cy="48" r="35" className="fill-none stroke-white/5 stroke-2" />
                        <motion.circle
                          cx="48"
                          cy="48"
                          r="35"
                          className="fill-none stroke-risk stroke-2"
                          strokeLinecap="round"
                          initial={{ strokeDasharray: "0 220" }}
                          animate={{ strokeDasharray: `${fatalityStrokeDash} 220` }}
                          transition={{ duration: 1.2, ease: "easeOut" }}
                        />
                      </svg>
                      <span className="absolute font-bebas text-3xl text-risk tracking-wider">
                        {peak.fatalityRatePercent.toFixed(1)}<span className="text-xs text-ice/40 font-sans font-light">%</span>
                      </span>
                    </div>
                    <span className="text-[9px] font-sans font-bold tracking-widest text-ice/50">
                      HISTORICAL DEATH RATIO
                    </span>
                  </div>

                </div>

                {/* Ascent History */}
                <div className="space-y-6">
                  <h3 className="text-xs font-sans tracking-widest text-ice/40 uppercase font-medium border-b border-white/5 pb-2">EXPEDITION HISTORY</h3>

                  {/* First Ascent */}
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-[10px] font-sans tracking-wider text-alpenglow-rose uppercase">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>FIRST ASCENT IN {peak.firstAscent.year}</span>
                    </div>
                    <p className="text-xs text-ice/80 leading-relaxed font-sans font-light">
                      {peak.firstAscent.expedition}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {peak.firstAscent.climbers.map((climber, i) => (
                        <span key={i} className="px-2 py-1 bg-white/[0.02] border border-white/5 rounded text-[10px] text-ice/70 font-sans">
                          {climber}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Winter Ascent */}
                  {peak.firstWinterAscent && (
                    <div className="space-y-3 border-t border-white/5 pt-4">
                      <div className="flex items-center space-x-2 text-[10px] font-sans tracking-wider text-glacier-bright uppercase">
                        <Compass className="w-3.5 h-3.5" />
                        <span>FIRST WINTER ASCENT IN {peak.firstWinterAscent.year}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {peak.firstWinterAscent.climbers.slice(0, 4).map((climber, i) => (
                          <span key={i} className="px-2 py-1 bg-white/[0.02] border border-white/5 rounded text-[10px] text-ice/70 font-sans">
                            {climber}
                          </span>
                        ))}
                        {peak.firstWinterAscent.climbers.length > 4 && (
                          <span className="px-2 py-1 bg-white/[0.02] border border-white/5 rounded text-[10px] text-ice/40 font-sans italic">
                            +{peak.firstWinterAscent.climbers.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Season / Totals */}
                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                    <div className="space-y-1">
                      <span className="text-[9px] font-sans text-ice/30 uppercase tracking-wider block">CLIMBING SEASON</span>
                      <span className="text-xs font-sans text-ice/80 font-medium">{peak.climbingSeason}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-sans text-ice/30 uppercase tracking-wider block">TOTAL RECORDED SUMMITS</span>
                      <span className="text-xs font-sans text-ice/80 font-medium">{peak.totalSummits.toLocaleString()} summits</span>
                    </div>
                  </div>

                </div>

                {/* Compare CTA */}
                <button
                  type="button"
                  onClick={handleCompareClick}
                  className="w-full py-4 border border-alpenglow-amber/20 hover:border-alpenglow-amber/80 rounded bg-gradient-to-r from-alpenglow-amber/5 to-alpenglow-rose/5 text-xs font-sans tracking-widest text-ice uppercase flex items-center justify-center space-x-2 transition-all duration-300 focus:outline-none touch-manipulation"
                >
                  <ArrowRightLeft className="w-4 h-4 text-alpenglow-amber" />
                  <span>COMPARE IN METRIC ENGINE</span>
                </button>

                {/* Bottom Back to Main Button */}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3.5 min-h-[44px] border border-white/10 hover:border-white/30 rounded bg-white/[0.02] hover:bg-white/[0.05] text-xs font-sans tracking-widest text-ice/75 hover:text-ice uppercase flex items-center justify-center space-x-2 transition-all duration-300 focus:outline-none touch-manipulation active:scale-[0.99]"
                >
                  <ArrowLeft className="w-4 h-4 text-glacier-bright" />
                  <span>BACK TO MAIN PAGE</span>
                </button>

              </div>

            </div>

          </div>
        </motion.div>
      </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(content, document.body);
}
