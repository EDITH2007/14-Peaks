"use client";

import { useState, useMemo } from "react";
import { peaks } from "@/data/peaks";
import { cn } from "@/lib/utils";
import { SlidersHorizontal, ArrowRightLeft } from "lucide-react";

// Altitude contextual milestones
const getAltitudeMilestone = (altitude: number) => {
  if (altitude < 1000) {
    return {
      elevation: "0m - 800m",
      title: "Sea Level to Foothills",
      fact: "Global sea level baseline. Human bodies operate at 100% arterial oxygen saturation here.",
    };
  } else if (altitude < 3000) {
    return {
      elevation: "2,228m",
      title: "Mount Kosciuszko",
      fact: "The highest point in mainland Australia. At this height, mild mountain sickness can begin for unacclimatized travelers.",
    };
  } else if (altitude < 5000) {
    return {
      elevation: "3,776m",
      title: "Mount Fuji Summit",
      fact: "Japan's iconic volcanic summit. Atmospheric pressure is approximately 64% of sea level.",
    };
  } else if (altitude < 6000) {
    return {
      elevation: "5,364m",
      title: "Everest Base Camp (South)",
      fact: "The primary staging area for Everest climbs. Atmospheric oxygen is roughly 50% of sea level. Acclimatization is mandatory.",
    };
  } else if (altitude < 7000) {
    return {
      elevation: "6,500m",
      title: "Highest Human Habitation Limit",
      fact: "The absolute maximum altitude where temporary high-altitude mining settlements or shelters have existed.",
    };
  } else if (altitude < 8000) {
    return {
      elevation: "7,500m",
      title: "Cruising Altitude of Turboprops",
      fact: "Commercial turboprop planes cruise at this elevation. Climbers face severe oxygen deprivation; sleep becomes difficult.",
    };
  } else if (altitude < 8500) {
    return {
      elevation: "8,000m",
      title: "Entry to the 'Death Zone'",
      fact: "Atmospheric pressure drops below 35%. The human body cannot adapt and begins to slowly consume itself; supplementary oxygen is vital.",
    };
  } else {
    return {
      elevation: "8,848m",
      title: "Mount Everest Summit / Commercial Jet Cruise",
      fact: "The peak of Mount Everest. You are now at the cruising altitude of short-haul commercial flights. Wind speeds can exceed 280 km/h.",
    };
  }
};

interface HeightComparisonToolProps {
  compareA: string;
  setCompareA: (id: string) => void;
  compareB: string;
  setCompareB: (id: string) => void;
}

export default function HeightComparisonTool({
  compareA,
  setCompareA,
  compareB,
  setCompareB,
}: HeightComparisonToolProps) {
  const [altitude, setAltitude] = useState(8000);

  const milestone = useMemo(() => getAltitudeMilestone(altitude), [altitude]);

  const peakA = useMemo(() => peaks.find((p) => p.id === compareA) || peaks[0], [compareA]);
  const peakB = useMemo(() => peaks.find((p) => p.id === compareB) || peaks[1], [compareB]);

  const selectPeakForCompare = (peakId: string) => {
    if (compareA === peakId) return;
    if (compareB === peakId) return;
    // Rotate comparisons
    setCompareA(compareB);
    setCompareB(peakId);
  };

  // Difference math
  const heightDiff = Math.abs(peakA.heightMeters - peakB.heightMeters);
  const tallerPeakName = peakA.heightMeters > peakB.heightMeters ? peakA.name : peakB.name;
  const fatalityDiff = Math.abs(peakA.fatalityRatePercent - peakB.fatalityRatePercent);
  const dangerousPeakName = peakA.fatalityRatePercent > peakB.fatalityRatePercent ? peakA.name : peakB.name;
  const ascentDiff = Math.abs(peakA.firstAscent.year - peakB.firstAscent.year);
  const olderAscentName = peakA.firstAscent.year < peakB.firstAscent.year ? peakA.name : peakB.name;

  const altitudePercent = (altitude / 9000) * 100;
  const deathZonePercent = (8000 / 9000) * 100;

  return (
    <section id="comparison" className="py-16 md:py-24 bg-night-sky border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-16">
          <div className="space-y-3 sm:space-y-4">
            <p className="text-xs font-sans tracking-[0.25em] sm:tracking-[0.4em] text-glacier-bright uppercase font-medium">
              METRIC ENGINE
            </p>
            <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-ice uppercase">
              Height &amp; Stats Comparison
            </h2>
            <p className="text-sm text-ice/50 font-sans max-w-xl font-light">
              Drag the slider to adjust the altitude marker and see what objects, layers, or limits operate at that altitude. Tap any peak bar to load it into the comparator.
            </p>
          </div>

          <blockquote className="lg:max-w-md pl-4 border-l-2 border-alpenglow-rose/60 space-y-1.5 py-1">
            <p className="text-xs sm:text-sm text-ice/75 italic font-sans font-light leading-relaxed">
              &ldquo;The mountain doesn&apos;t say you are black, you are white, you are weak, you are strong. It&apos;s one rule for everybody. If you give up, you die.&rdquo;
            </p>
            <footer className="text-[10px] font-sans tracking-[0.2em] text-alpenglow-rose/90 uppercase">
              — Nirmal &ldquo;Nimsdai&rdquo; Purja · On the Death Zone
            </footer>
          </blockquote>
        </div>

        {/* 1. Bar Chart and Slider Layer */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12 items-start">
          
          {/* Chart Container (Takes 3 cols on desktop) */}
          <div className="lg:col-span-3 space-y-5 sm:space-y-6">
            {/* Active Comparison Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-sans tracking-widest uppercase">
              <span className="text-ice/40">Tap any peak to compare</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-glacier-bright font-semibold">{peakA.name}</span>
                <span className="text-ice/35 lowercase">vs</span>
                <span className="text-alpenglow-amber font-semibold">{peakB.name}</span>
              </div>
            </div>

            {/* Mobile Graph: Full-width Horizontal Bar Chart (no horizontal scroll, full peak names) */}
            <div className="md:hidden bg-white/[0.015] border border-white/10 rounded-lg p-3 sm:p-4 space-y-3">
              {/* Mobile Scale Header & Live Altitude Pill */}
              <div className="relative px-2.5 pt-6 pb-1 border border-transparent border-b-white/10">
                {/* Floating Altitude Badge aligned with bar track */}
                <div
                  className={cn(
                    "absolute top-0 z-20 bg-alpenglow-rose text-night-sky text-[9px] font-mono font-bold px-2 py-0.5 rounded tracking-wider shadow-md whitespace-nowrap transition-all duration-150",
                    altitude < 1200 ? "translate-x-0" : altitude > 7800 ? "-translate-x-full" : "-translate-x-1/2"
                  )}
                  style={{ left: `calc(11px + (100% - 22px) * ${altitude / 9000})` }}
                >
                  {altitude.toLocaleString()}m
                </div>

                {/* Scale Axis Labels */}
                <div className="relative h-4 text-[9px] font-mono text-ice/35">
                  <span className="absolute left-0">0m</span>
                  <span className="absolute -translate-x-1/2" style={{ left: `${(3000 / 9000) * 100}%` }}>
                    3k
                  </span>
                  <span className="absolute -translate-x-1/2" style={{ left: `${(6000 / 9000) * 100}%` }}>
                    6k
                  </span>
                  <span
                    className="absolute -translate-x-1/2 text-alpenglow-rose/80 font-semibold"
                    style={{ left: `${deathZonePercent}%` }}
                  >
                    8k
                  </span>
                  <span className="absolute right-0">9k</span>
                </div>
              </div>

              {/* 14 Peak Horizontal Bars */}
              <div className="relative space-y-1.5">
                {/* Continuous vertical Death Zone reference line */}
                <div
                  className="absolute top-0 bottom-0 border-l border-dashed border-alpenglow-rose/30 pointer-events-none z-0"
                  style={{ left: `calc(11px + (100% - 22px) * ${deathZonePercent / 100})` }}
                />

                {/* Continuous vertical live Altitude Marker line */}
                <div
                  className="absolute top-0 bottom-0 border-l-2 border-dashed border-alpenglow-rose/80 pointer-events-none z-20 transition-all duration-150"
                  style={{ left: `calc(11px + (100% - 22px) * ${altitudePercent / 100})` }}
                />

                {peaks.map((peak) => {
                  const widthPercent = (peak.heightMeters / 9000) * 100;
                  const isActive = peak.heightMeters >= altitude;
                  const isA = peak.id === compareA;
                  const isB = peak.id === compareB;
                  const isCompared = isA || isB;

                  return (
                    <button
                      type="button"
                      key={peak.id}
                      onClick={() => selectPeakForCompare(peak.id)}
                      aria-pressed={isCompared}
                      className={cn(
                        "w-full text-left rounded-md px-2.5 py-2 transition-colors relative z-10 border touch-manipulation",
                        isCompared
                          ? "bg-white/[0.04] border-alpenglow-amber/40"
                          : "bg-transparent border-transparent hover:bg-white/[0.02]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[10px] font-mono text-ice/35 tabular-nums w-4 shrink-0">
                            {String(peak.rank).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "text-xs font-sans tracking-wide truncate",
                              isCompared ? "text-alpenglow-amber font-semibold" : isActive ? "text-ice font-medium" : "text-ice/50"
                            )}
                          >
                            {peak.name}
                          </span>
                          {isA && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-glacier-bright/20 text-glacier-bright border border-glacier-bright/30 shrink-0">
                              A
                            </span>
                          )}
                          {isB && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-alpenglow-amber/20 text-alpenglow-amber border border-alpenglow-amber/30 shrink-0">
                              B
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "text-xs font-mono tabular-nums shrink-0",
                            isActive ? "text-alpenglow-amber" : "text-ice/45"
                          )}
                        >
                          {peak.heightMeters.toLocaleString()}m
                        </span>
                      </div>

                      {/* Horizontal Track (0m to 9,000m) */}
                      <div className="relative h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        {[3000, 6000].map((h) => (
                          <div
                            key={h}
                            className="absolute top-0 bottom-0 w-px bg-white/10"
                            style={{ left: `${(h / 9000) * 100}%` }}
                          />
                        ))}
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-300",
                            isActive
                              ? "bg-gradient-to-r from-alpenglow-rose/70 to-alpenglow-amber"
                              : "bg-gradient-to-r from-glacier-deep/50 to-glacier-bright/60 opacity-45"
                          )}
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop & Tablet Graph: Vertical Skyline Bar Chart with aligned 0-9,000m scale & full angled names */}
            <div className="hidden md:block pt-12">
              <div className="flex items-stretch">
                {/* Left Y-Axis Scale Gutter */}
                <div className="w-14 shrink-0 relative h-[340px] pr-2 text-right select-none">
                  {[0, 3000, 6000, 8000, 9000].map((h) => (
                    <span
                      key={h}
                      className={cn(
                        "absolute right-2 translate-y-1/2 text-[9px] font-mono tracking-wider whitespace-nowrap",
                        h === 8000 ? "text-alpenglow-rose font-semibold" : "text-ice/30"
                      )}
                      style={{ bottom: `${(h / 9000) * 100}%` }}
                    >
                      {h.toLocaleString()}m
                    </span>
                  ))}
                </div>

                {/* Exact 0m-9,000m Plot Area */}
                <div className="flex-1 relative h-[340px] border-b border-l border-white/10">
                  {/* Horizontal Gridlines */}
                  {[3000, 6000, 8000, 9000].map((h) => (
                    <div
                      key={h}
                      className={cn(
                        "absolute left-0 right-0 border-t pointer-events-none",
                        h === 8000 ? "border-alpenglow-rose/20" : "border-white/[0.04]"
                      )}
                      style={{ bottom: `${(h / 9000) * 100}%` }}
                    >
                      {h === 8000 && (
                        <span className="absolute right-2 -translate-y-full pb-0.5 text-[8px] font-sans tracking-[0.2em] text-alpenglow-rose/60 uppercase">
                          Death Zone
                        </span>
                      )}
                    </div>
                  ))}

                  {/* Horizontal Altitude Ruler Line */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-alpenglow-rose/75 z-20 transition-all duration-150 pointer-events-none"
                    style={{ bottom: `${altitudePercent}%` }}
                  >
                    <div className="absolute left-0 -translate-y-1/2 bg-alpenglow-rose text-night-sky text-[9px] font-mono font-bold px-2 py-0.5 rounded-r tracking-wider uppercase shadow-md">
                      {altitude.toLocaleString()}m
                    </div>
                  </div>

                  {/* Vertical Peak Bars */}
                  <div className="absolute inset-0 flex items-end justify-between px-2 gap-1.5 lg:gap-2">
                    {peaks.map((peak) => {
                      const heightPercent = (peak.heightMeters / 9000) * 100;
                      const isActive = peak.heightMeters >= altitude;
                      const isA = peak.id === compareA;
                      const isB = peak.id === compareB;
                      const isCompared = isA || isB;

                      return (
                        <button
                          type="button"
                          key={peak.id}
                          onClick={() => selectPeakForCompare(peak.id)}
                          aria-pressed={isCompared}
                          aria-label={`${peak.name}, ${peak.heightMeters} meters`}
                          className="group flex flex-col items-center justify-end h-full flex-1 cursor-pointer relative focus:outline-none"
                        >
                          {/* Bar Graphic aligned to 0-9,000m */}
                          <div
                            className="w-full rounded-t transition-all duration-300 relative"
                            style={{ height: `${heightPercent}%` }}
                          >
                            {/* Hover / Focus Tooltip */}
                            <div className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 absolute -top-9 left-1/2 -translate-x-1/2 bg-night-surface border border-white/15 px-2.5 py-1 rounded text-[10px] font-sans text-ice tracking-wider whitespace-nowrap z-30 pointer-events-none shadow-lg">
                              {peak.name}: <span className="font-mono text-alpenglow-amber">{peak.heightMeters.toLocaleString()}m</span>
                            </div>

                            {/* Compare A/B Indicator */}
                            {isCompared && (
                              <div
                                className={cn(
                                  "absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold z-20 pointer-events-none",
                                  isA
                                    ? "bg-glacier-bright text-night-sky"
                                    : "bg-alpenglow-amber text-night-sky"
                                )}
                              >
                                {isA ? "A" : "B"}
                              </div>
                            )}

                            {/* Bar Fill Gradient */}
                            <div
                              className={cn(
                                "absolute inset-0 rounded-t transition-all duration-300",
                                isActive
                                  ? "bg-gradient-to-t from-alpenglow-rose/60 to-alpenglow-amber"
                                  : "bg-gradient-to-t from-glacier-deep/40 to-glacier-bright/60 opacity-35"
                              )}
                            />

                            {/* Selected Outline */}
                            {isCompared && (
                              <div
                                className={cn(
                                  "absolute inset-x-[-2px] inset-y-[-2px] border rounded-t pointer-events-none",
                                  isA ? "border-glacier-bright" : "border-alpenglow-amber"
                                )}
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* X-Axis Full Peak Names Row (below chart border so names never clip or distort scale) */}
              <div className="flex ml-14 px-2 gap-1.5 lg:gap-2 h-24">
                {peaks.map((peak) => {
                  const isActive = peak.heightMeters >= altitude;
                  const isA = peak.id === compareA;
                  const isB = peak.id === compareB;

                  return (
                    <div key={peak.id} className="flex-1 relative">
                      <button
                        type="button"
                        onClick={() => selectPeakForCompare(peak.id)}
                        aria-pressed={isA || isB}
                        className={cn(
                          "absolute top-2 right-1/2 origin-top-right -rotate-45 whitespace-nowrap text-right text-[10px] font-sans tracking-wider transition-colors cursor-pointer focus:outline-none",
                          isA
                            ? "text-glacier-bright font-bold"
                            : isB
                            ? "text-alpenglow-amber font-bold"
                            : isActive
                            ? "text-ice/85 hover:text-ice"
                            : "text-ice/35 hover:text-ice/60"
                        )}
                      >
                        {peak.name}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Slider Control Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:space-x-6 bg-white/[0.01] border border-white/5 rounded-lg p-5 sm:p-6">
              <div className="flex items-center justify-between sm:justify-start sm:space-x-3 shrink-0">
                <div className="flex items-center space-x-2.5">
                  <SlidersHorizontal className="w-5 h-5 text-alpenglow-rose shrink-0" />
                  <span className="sm:hidden text-xs font-sans tracking-wider text-ice/60 uppercase">Altitude</span>
                </div>
                <span className="sm:hidden text-sm font-sans text-alpenglow-rose font-semibold tabular-nums">
                  {altitude.toLocaleString()}m
                </span>
              </div>
              <div className="flex-grow space-y-2.5 sm:space-y-1.5">
                <div className="hidden sm:flex items-center justify-between text-xs font-sans tracking-wider text-ice/60">
                  <span>Sea Level (0m)</span>
                  <span className="text-alpenglow-rose font-medium">Set Altitude: {altitude.toLocaleString()}m</span>
                  <span>Atmosphere Apex (9,000m)</span>
                </div>
                <input
                  type="range"
                  aria-label="Set altitude in meters"
                  min="0"
                  max="9000"
                  value={altitude}
                  onChange={(e) => setAltitude(parseInt(e.target.value, 10))}
                  className="altitude-slider w-full accent-alpenglow-rose bg-white/10 rounded-lg appearance-none h-2 sm:h-1.5 cursor-pointer touch-pan-y"
                />
                <div className="flex sm:hidden items-center justify-between text-[10px] font-sans tracking-wider text-ice/45">
                  <span>Sea Level (0m)</span>
                  <span>Apex (9,000m)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Altitude Fact Card (Takes 1 col on desktop) */}
          <div className="glass-panel p-6 sm:p-8 rounded-lg space-y-5 sm:space-y-6 h-full flex flex-col justify-between min-h-[190px] sm:min-h-[220px]">
            <div className="space-y-4">
              <span className="text-[10px] font-sans tracking-[0.25em] text-alpenglow-rose uppercase font-medium">
                ALTITUDE COMPARATIVE
              </span>
              <h3 className="font-bebas text-2xl tracking-wide text-ice">
                {milestone.title}
              </h3>
              <p className="text-xs text-ice/60 font-sans leading-relaxed font-light">
                {milestone.fact}
              </p>
            </div>
            <div className="border-t border-white/5 pt-4 text-right">
              <span className="font-bebas text-3xl tracking-widest text-alpenglow-amber">
                {milestone.elevation}
              </span>
            </div>
          </div>

        </div>

        {/* 2. Side-By-Side Comparison Matrix */}
        <div className="mt-12 md:mt-16 bg-white/[0.01] border border-white/5 rounded-lg p-5 sm:p-8 space-y-6 sm:space-y-8">
          <div className="flex items-center space-x-3 border-b border-white/5 pb-4">
            <ArrowRightLeft className="w-5 h-5 text-glacier-bright" />
            <h3 className="font-bebas text-2xl tracking-wider text-ice uppercase">
              Peak Comparator Matrix
            </h3>
          </div>

          {/* Compare dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
            <div className="space-y-2">
              <label htmlFor="compare-peak-a" className="text-[10px] font-sans tracking-widest text-glacier-bright/80 uppercase">
                Compare Peak A
              </label>
              <select
                id="compare-peak-a"
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="w-full bg-night-surface border border-white/10 rounded px-4 py-3 text-base sm:text-sm font-sans text-ice focus:outline-none focus:border-glacier-bright"
              >
                {peaks.map((p) => (
                  <option key={p.id} value={p.id} className="bg-night-surface text-ice">
                    {p.name} ({p.heightMeters.toLocaleString()}m)
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="compare-peak-b" className="text-[10px] font-sans tracking-widest text-alpenglow-amber/80 uppercase">
                Compare Peak B
              </label>
              <select
                id="compare-peak-b"
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="w-full bg-night-surface border border-white/10 rounded px-4 py-3 text-base sm:text-sm font-sans text-ice focus:outline-none focus:border-alpenglow-amber"
              >
                {peaks.map((p) => (
                  <option key={p.id} value={p.id} className="bg-night-surface text-ice">
                    {p.name} ({p.heightMeters.toLocaleString()}m)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Comparison Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 pt-2 sm:pt-4">
            
            {/* Height Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[150px] md:min-h-[168px]">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">ELEVATION DELTA</span>
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-sans text-glacier-bright/80 truncate">{peakA.name}</span>
                  <span className="text-3xl font-bebas text-ice">{peakA.heightMeters.toLocaleString()}m</span>
                </div>
                <span className="text-xs text-ice/40 font-light pb-1 shrink-0">vs</span>
                <div className="text-right min-w-0">
                  <span className="block text-[10px] font-sans text-alpenglow-amber/80 truncate">{peakB.name}</span>
                  <span className="text-3xl font-bebas text-ice">{peakB.heightMeters.toLocaleString()}m</span>
                </div>
              </div>
              <p className="text-xs text-glacier-bright leading-relaxed font-sans font-light">
                {heightDiff === 0 
                  ? "Both peaks share the exact same height metric." 
                  : `${tallerPeakName} is ${heightDiff.toLocaleString()} meters taller.`}
              </p>
            </div>

            {/* Danger Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[150px] md:min-h-[168px]">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">FATALITY EXPOSURE</span>
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-sans text-glacier-bright/80 truncate">{peakA.name}</span>
                  <span className="text-3xl font-bebas text-risk">{peakA.fatalityRatePercent}%</span>
                </div>
                <span className="text-xs text-ice/40 font-light pb-1 shrink-0">vs</span>
                <div className="text-right min-w-0">
                  <span className="block text-[10px] font-sans text-alpenglow-amber/80 truncate">{peakB.name}</span>
                  <span className="text-3xl font-bebas text-risk">{peakB.fatalityRatePercent}%</span>
                </div>
              </div>
              <p className="text-xs text-risk leading-relaxed font-sans font-light">
                {fatalityDiff === 0
                  ? "Both summits present equal historical casualty rates."
                  : `${dangerousPeakName} is ${fatalityDiff.toFixed(1)}% riskier historically.`}
              </p>
            </div>

            {/* History Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[150px] md:min-h-[168px]">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">ASCENT EPOCH GAP</span>
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[10px] font-sans text-glacier-bright/80 truncate">{peakA.name}</span>
                  <span className="text-3xl font-bebas text-alpenglow-amber">{peakA.firstAscent.year}</span>
                </div>
                <span className="text-xs text-ice/40 font-light pb-1 shrink-0">vs</span>
                <div className="text-right min-w-0">
                  <span className="block text-[10px] font-sans text-alpenglow-amber/80 truncate">{peakB.name}</span>
                  <span className="text-3xl font-bebas text-alpenglow-amber">{peakB.firstAscent.year}</span>
                </div>
              </div>
              <p className="text-xs text-alpenglow-amber leading-relaxed font-sans font-light">
                {ascentDiff === 0
                  ? "Both giants were scaled in the same calendar year."
                  : `${olderAscentName} was summited first, ${ascentDiff} years earlier.`}
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
