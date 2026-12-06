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

  return (
    <section id="comparison" className="py-16 md:py-24 bg-night-sky border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Section Header */}
        <div className="space-y-3 sm:space-y-4 mb-10 md:mb-16">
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

        {/* 1. Bar Chart and Slider Layer */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12 items-start">
          
          {/* Chart Container (Takes 3 cols on desktop) */}
          <div className="lg:col-span-3 space-y-5 sm:space-y-6">
            <div className="flex items-center justify-between md:hidden text-[10px] font-sans tracking-widest text-ice/40 uppercase">
              <span>Swipe chart horizontally</span>
              <span className="text-alpenglow-amber">{peakA.name.split(" ")[0]} vs {peakB.name.split(" ")[0]}</span>
            </div>
            <div className="overflow-x-auto no-scrollbar touch-pan-x -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
              <div className="relative h-[300px] sm:h-[320px] md:h-[400px] border-b border-l border-white/10 pl-4 pb-6 md:pb-2 pt-8 flex items-end justify-between min-w-[600px] md:min-w-0 w-full">
                
                {/* Horizontal Altitude Ruler Line */}
                <div 
                  className="absolute left-0 right-0 border-t border-dashed border-alpenglow-rose/60 z-20 flex items-center transition-all duration-300 pointer-events-none"
                  style={{
                    bottom: `${(altitude / 9000) * 100}%`,
                  }}
                >
                  <div className="bg-alpenglow-rose text-night-sky text-[9px] font-sans font-bold px-2 py-0.5 rounded-r tracking-wider uppercase shadow-md sticky left-0 z-30">
                    {altitude.toLocaleString()}m
                  </div>
                </div>

                {/* Grid lines */}
                {[3000, 6000, 8000].map((h) => (
                  <div 
                    key={h}
                    className="absolute left-0 right-0 border-t border-white/[0.03] pointer-events-none"
                    style={{ bottom: `${(h / 9000) * 100}%` }}
                  >
                    <span className="absolute left-2 -translate-y-full text-[8px] font-sans text-ice/20 tracking-wider">
                      {h}m {h === 8000 && "— DEATH ZONE"}
                    </span>
                  </div>
                ))}

                {/* Vertical Bars */}
                {peaks.map((peak) => {
                  const heightPercent = (peak.heightMeters / 9000) * 100;
                  const isActive = peak.heightMeters >= altitude;
                  const isCompared = peak.id === compareA || peak.id === compareB;

                  return (
                    <div
                      key={peak.id}
                      onClick={() => selectPeakForCompare(peak.id)}
                      className="group flex flex-col items-center justify-end h-full flex-1 mx-0.5 md:mx-1 cursor-pointer relative"
                    >
                      {/* Bar graphic */}
                      <div 
                        className="w-full rounded-t transition-all duration-500 relative"
                        style={{
                          height: `calc(${heightPercent}% - 28px)`,
                        }}
                      >
                        {/* Tooltip on hover */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute -top-10 left-1/2 -translate-x-1/2 bg-night-surface border border-white/10 px-2 py-1 rounded text-[10px] text-ice tracking-wider whitespace-nowrap z-30 pointer-events-none">
                          {peak.name}: {peak.heightMeters}m
                        </div>

                        {/* Bar Fill Gradient */}
                        <div 
                          className={cn(
                            "absolute inset-0 rounded-t transition-all duration-500",
                            isActive
                              ? "bg-gradient-to-t from-alpenglow-rose/60 to-alpenglow-amber"
                              : "bg-gradient-to-t from-glacier-deep/40 to-glacier-bright/60 opacity-30"
                          )}
                        />

                        {/* Selected Outline */}
                        {isCompared && (
                          <div className="absolute inset-x-[-2px] inset-y-[-2px] border border-alpenglow-amber rounded-t animate-pulse pointer-events-none" />
                        )}
                      </div>

                      {/* Label Wrapper */}
                      <div className="h-7 w-full flex items-center justify-center shrink-0">
                        <span className={cn(
                          "text-[9px] font-sans tracking-widest origin-left rotate-45 md:rotate-0 text-center block max-w-full truncate",
                          isCompared ? "text-alpenglow-amber font-bold" : isActive ? "text-ice" : "text-ice/30"
                        )}>
                          {peak.name.split(" ")[0]}
                        </span>
                      </div>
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
                  onChange={(e) => setAltitude(parseInt(e.target.value))}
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
              <label htmlFor="compare-peak-a" className="text-[10px] font-sans tracking-widest text-ice/40 uppercase">Compare Peak A</label>
              <select
                id="compare-peak-a"
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="w-full bg-night-surface border border-white/10 rounded px-4 py-3 text-base sm:text-sm font-sans text-ice focus:outline-none focus:border-glacier-bright"
              >
                {peaks.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.heightMeters}m)</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="compare-peak-b" className="text-[10px] font-sans tracking-widest text-ice/40 uppercase">Compare Peak B</label>
              <select
                id="compare-peak-b"
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="w-full bg-night-surface border border-white/10 rounded px-4 py-3 text-base sm:text-sm font-sans text-ice focus:outline-none focus:border-glacier-bright"
              >
                {peaks.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.heightMeters}m)</option>
                ))}
              </select>
            </div>
          </div>

          {/* Comparison Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 pt-2 sm:pt-4">
            
            {/* Height Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[140px] md:h-40">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">ELEVATION DELTA</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bebas text-ice">{peakA.heightMeters}m</span>
                <span className="text-xs text-ice/40 font-light">vs</span>
                <span className="text-3xl font-bebas text-ice">{peakB.heightMeters}m</span>
              </div>
              <p className="text-xs text-glacier-bright leading-relaxed font-sans font-light">
                {heightDiff === 0 
                  ? "Both peaks share the exact same height metric." 
                  : `${tallerPeakName} is ${heightDiff} meters taller.`}
              </p>
            </div>

            {/* Danger Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[140px] md:h-40">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">FATALITY EXPOSURE</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bebas text-risk">{peakA.fatalityRatePercent}%</span>
                <span className="text-xs text-ice/40 font-light">vs</span>
                <span className="text-3xl font-bebas text-risk">{peakB.fatalityRatePercent}%</span>
              </div>
              <p className="text-xs text-risk leading-relaxed font-sans font-light">
                {fatalityDiff === 0
                  ? "Both summits present equal historical casualty rates."
                  : `${dangerousPeakName} is ${fatalityDiff.toFixed(1)}% riskier historically.`}
              </p>
            </div>

            {/* History Card */}
            <div className="glass-panel p-5 sm:p-6 rounded flex flex-col justify-between gap-3 min-h-[140px] md:h-40">
              <span className="text-[9px] font-sans tracking-widest text-ice/30 uppercase">ASCENT EPOCH GAP</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bebas text-alpenglow-amber">{peakA.firstAscent.year}</span>
                <span className="text-xs text-ice/40 font-light">vs</span>
                <span className="text-3xl font-bebas text-alpenglow-amber">{peakB.firstAscent.year}</span>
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
