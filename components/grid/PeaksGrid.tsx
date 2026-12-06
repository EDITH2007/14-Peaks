"use client";

import { useState, useMemo, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Search, X } from "lucide-react";
import { Peak, peaks } from "@/data/peaks";
import PeakCard from "./PeakCard";
import { cn } from "@/lib/utils";
import { EASE_CINEMATIC } from "@/lib/animations";

interface PeaksGridProps {
  onSelectPeak: (peak: Peak) => void;
}

export default function PeaksGrid({ onSelectPeak }: PeaksGridProps) {
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [hasInteracted, setHasInteracted] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.05 });

  // Countries extraction
  const countries = useMemo(() => {
    const list = new Set<string>();
    peaks.forEach((p) => p.location.countries.forEach((c) => list.add(c)));
    return ["All", ...Array.from(list)];
  }, []);

  const normalizedQuery = useMemo(
    () => search.trim().replace(/\s+/g, " ").toLowerCase(),
    [search]
  );

  const isFiltered = normalizedQuery.length > 0 || selectedCountry !== "All";
  const shouldShowCards = isInView || hasInteracted || isFiltered;

  // Filter logic
  const filteredPeaks = useMemo(() => {
    return peaks.filter((peak) => {
      const matchesCountry =
        selectedCountry === "All" ||
        peak.location.countries.includes(selectedCountry);

      if (!matchesCountry) return false;
      if (!normalizedQuery) return true;

      const matchesText =
        peak.name.toLowerCase().includes(normalizedQuery) ||
        (peak.nickname?.toLowerCase().includes(normalizedQuery) ?? false) ||
        peak.localNames.some((n) => n.toLowerCase().includes(normalizedQuery)) ||
        peak.rangeName.toLowerCase().includes(normalizedQuery) ||
        peak.location.countries.some((c) =>
          c.toLowerCase().includes(normalizedQuery)
        );

      const matchesElevation =
        normalizedQuery.length >= 3 &&
        /^\d+$/.test(normalizedQuery) &&
        String(peak.heightMeters).includes(normalizedQuery);

      return matchesText || matchesElevation;
    });
  }, [normalizedQuery, selectedCountry]);

  const handleResetFilters = () => {
    setHasInteracted(true);
    setSearch("");
    setSelectedCountry("All");
  };

  const getGridSpan = (rank: number) => {
    switch (rank) {
      case 1: // Everest (2x2)
        return "lg:col-span-2 lg:row-span-2 md:col-span-2 md:row-span-2 col-span-1";
      case 2: // K2 (2x1)
        return "lg:col-span-2 lg:row-span-1 md:col-span-2 col-span-1";
      case 5: // Makalu (1x2)
        return "lg:col-span-1 lg:row-span-2 md:col-span-1 md:row-span-2 col-span-1";
      case 7: // Dhaulagiri I (2x1)
        return "lg:col-span-2 lg:row-span-1 md:col-span-2 col-span-1";
      case 9: // Nanga Parbat (1x2)
        return "lg:col-span-1 lg:row-span-2 md:col-span-1 md:row-span-2 col-span-1";
      case 11: // Gasherbrum I (2x1)
        return "lg:col-span-2 lg:row-span-1 md:col-span-2 col-span-1";
      case 13: // Gasherbrum II (2x1)
        return "lg:col-span-2 lg:row-span-1 md:col-span-2 col-span-1";
      case 14: // Shishapangma (2x1)
        return "lg:col-span-2 lg:row-span-1 md:col-span-2 col-span-1";
      default: // 3, 4, 6, 8, 10, 12 (1x1)
        return "lg:col-span-1 lg:row-span-1 md:col-span-1 col-span-1";
    }
  };

  return (
    <section
      ref={sectionRef}
      id="peaks-grid"
      className="scroll-mt-16 py-16 md:py-24 bg-night-sky border-t border-white/5 relative"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(46,110,142,0.03),transparent_60%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-16">
          <div className="space-y-3 sm:space-y-4">
            <p className="text-xs font-sans tracking-[0.25em] sm:tracking-[0.4em] text-alpenglow-rose uppercase font-medium">
              ELEVATION PROFILE ARCHIVES
            </p>
            <h2 className="font-bebas text-4xl md:text-6xl tracking-wider text-ice uppercase">
              The Fourteen Giants
            </h2>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-label="Search summits"
                placeholder="Search summits..."
                value={search}
                onFocus={() => setHasInteracted(true)}
                onChange={(e) => {
                  setHasInteracted(true);
                  setSearch(e.target.value);
                }}
                className="w-full bg-white/[0.02] border border-white/10 rounded px-4 py-2.5 sm:py-2 pl-10 pr-9 text-base sm:text-xs font-sans tracking-wider text-ice placeholder-ice/30 focus:outline-none focus:border-alpenglow-amber/50 transition-all duration-300"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ice/40 pointer-events-none" />
              {search.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setHasInteracted(true);
                    setSearch("");
                  }}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded text-ice/50 hover:text-ice transition-colors touch-manipulation"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Country Tabs */}
            <div
              role="group"
              aria-label="Filter by country"
              className="flex items-center space-x-1.5 bg-white/[0.02] border border-white/5 p-1 rounded overflow-x-auto no-scrollbar touch-pan-x max-w-full"
            >
              {countries.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={selectedCountry === c}
                  onClick={() => {
                    setHasInteracted(true);
                    setSelectedCountry(c);
                  }}
                  className={cn(
                    "px-3 py-2 sm:py-1.5 rounded text-[10px] font-sans tracking-widest uppercase transition-all duration-300 focus:outline-none whitespace-nowrap shrink-0 touch-manipulation border",
                    selectedCountry === c
                      ? "bg-alpenglow-amber/15 border-alpenglow-amber/30 text-alpenglow-amber font-medium"
                      : "border-transparent text-ice/50 hover:text-ice/85"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active filter summary */}
        {isFiltered && (
          <div className="flex items-center justify-between gap-4 mb-6 text-[11px] font-sans tracking-wider text-ice/60">
            <span>
              Showing <span className="text-ice font-medium">{filteredPeaks.length}</span> of{" "}
              {peaks.length} summits
              {selectedCountry !== "All" && (
                <>
                  {" "}
                  in <span className="text-alpenglow-amber">{selectedCountry}</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-alpenglow-rose hover:text-alpenglow-amber uppercase tracking-widest text-[10px] transition-colors touch-manipulation py-1"
            >
              Reset
            </button>
          </div>
        )}

        {/* Asymmetric Grid */}
        {filteredPeaks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 grid-flow-dense gap-4 sm:gap-6 auto-rows-[minmax(240px,auto)] md:auto-rows-[260px]">
            {filteredPeaks.map((peak, index) => (
              <motion.div
                key={peak.id}
                initial={{ opacity: 0, y: 18 }}
                animate={
                  shouldShowCards
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 18 }
                }
                transition={{
                  duration: 0.45,
                  delay: isFiltered
                    ? Math.min(index * 0.03, 0.18)
                    : Math.min(index * 0.04, 0.35),
                  ease: EASE_CINEMATIC,
                }}
                className={cn("w-full h-full", getGridSpan(peak.rank))}
              >
                <PeakCard peak={peak} onSelect={onSelectPeak} />
              </motion.div>
            ))}
          </div>
        ) : (
          /* Empty state */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-16 sm:py-20 px-4 border border-dashed border-white/10 rounded-lg bg-white/[0.01] space-y-4"
          >
            <p className="text-sm font-sans tracking-widest text-ice/50 uppercase">
              No giant peaks match your search criteria.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 rounded border border-alpenglow-amber/30 bg-alpenglow-amber/10 text-alpenglow-amber text-xs font-sans tracking-widest uppercase hover:bg-alpenglow-amber/20 transition-colors touch-manipulation"
            >
              Reset filters
            </button>
          </motion.div>
        )}

      </div>
    </section>
  );
}
