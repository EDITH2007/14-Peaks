"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";
import { Peak, peaks } from "@/data/peaks";
import PeakCard from "./PeakCard";
import { cn } from "@/lib/utils";
import { fadeInUp, staggerContainer } from "@/lib/animations";

interface PeaksGridProps {
  onSelectPeak: (peak: Peak) => void;
}

export default function PeaksGrid({ onSelectPeak }: PeaksGridProps) {
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");

  // Countries extraction
  const countries = useMemo(() => {
    const list = new Set<string>();
    peaks.forEach(p => p.location.countries.forEach(c => list.add(c)));
    return ["All", ...Array.from(list)];
  }, []);

  // Filter logic
  const filteredPeaks = useMemo(() => {
    return peaks.filter((peak) => {
      const matchesSearch =
        peak.name.toLowerCase().includes(search.toLowerCase()) ||
        peak.nickname?.toLowerCase().includes(search.toLowerCase()) ||
        peak.location.countries.some(c => c.toLowerCase().includes(search.toLowerCase()));

      const matchesCountry =
        selectedCountry === "All" ||
        peak.location.countries.includes(selectedCountry);

      return matchesSearch && matchesCountry;
    });
  }, [search, selectedCountry]);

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
    <section id="peaks-grid" className="py-16 md:py-24 bg-night-sky border-t border-white/5 relative">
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
                aria-label="Search summits"
                placeholder="Search summits..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white/[0.02] border border-white/10 rounded px-4 py-2.5 sm:py-2 pl-10 text-base sm:text-xs font-sans tracking-wider text-ice placeholder-ice/30 focus:outline-none focus:border-alpenglow-amber/50 transition-all duration-300"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ice/40" />
            </div>

            {/* Country Tabs */}
            <div className="flex items-center space-x-1.5 bg-white/[0.02] border border-white/5 p-1 rounded overflow-x-auto no-scrollbar touch-pan-x max-w-full">
              {countries.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCountry(c)}
                  className={cn(
                    "px-3 py-2 sm:py-1.5 rounded text-[10px] font-sans tracking-widest uppercase transition-all duration-300 focus:outline-none whitespace-nowrap shrink-0 touch-manipulation",
                    selectedCountry === c
                      ? "bg-white/[0.05] text-alpenglow-amber font-medium"
                      : "text-ice/40 hover:text-ice/80"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Asymmetric Grid */}
        <motion.div
          variants={staggerContainer(0.08, 0.05)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 auto-rows-[minmax(240px,auto)] md:auto-rows-[260px]"
        >
          <AnimatePresence mode="popLayout">
            {filteredPeaks.map((peak) => (
              <motion.div
                key={peak.id}
                variants={fadeInUp}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn("w-full", getGridSpan(peak.rank))}
              >
                <PeakCard peak={peak} onSelect={onSelectPeak} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty state */}
        {filteredPeaks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border border-dashed border-white/5 rounded-lg bg-white/[0.01]"
          >
            <p className="text-sm font-sans tracking-widest text-ice/40 uppercase">
              No giant peaks match your search criteria.
            </p>
          </motion.div>
        )}

      </div>
    </section>
  );
}
