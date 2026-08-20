"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Peak, peaks } from "@/data/peaks";
import Hero from "@/components/hero/Hero";
import StatsDashboard from "@/components/stats/StatsDashboard";
import PeaksGrid from "@/components/grid/PeaksGrid";
import HeightComparisonTool from "@/components/compare/HeightComparisonTool";
import AscentTimeline from "@/components/timeline/AscentTimeline";
import PeakDetailPanel from "@/components/detail/PeakDetailPanel";

// Lazy load the React Three Fiber explorer with ssr: false to speed up initial paint
const PeakExplorerScene = dynamic(
  () => import("@/components/explorer3d/PeakExplorerScene"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4 bg-night-sky">
        <div className="w-10 h-10 border-t-2 border-r-2 border-alpenglow-rose rounded-full animate-spin" />
        <span className="text-[10px] font-sans tracking-[0.2em] text-ice/40 uppercase">Rendering 3D range...</span>
      </div>
    ),
  }
);

function SummitAtlasContent() {
  const searchParams = useSearchParams();
  
  // Hoisted state
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);
  const [compareA, setCompareA] = useState<string>("everest");
  const [compareB, setCompareB] = useState<string>("k2");

  // Synchronize state with URL parameters for deep-linking
  useEffect(() => {
    const peakSlug = searchParams?.get("peak");
    if (peakSlug) {
      const found = peaks.find((p) => p.id === peakSlug);
      if (found) {
        setSelectedPeak(found);
      }
    }
  }, [searchParams]);

  // Handle peak selection & update URL query parameters without full page refreshes
  const handleSelectPeak = (peak: Peak | null) => {
    setSelectedPeak(peak);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (peak) {
        params.set("peak", peak.id);
      } else {
        params.delete("peak");
      }
      const newUrl = params.toString() 
        ? `${window.location.pathname}?${params.toString()}` 
        : window.location.pathname;
      window.history.pushState({ path: newUrl }, "", newUrl);
    }
  };

  // Hoisted compare setter
  const handleCompareSelect = (peakId: string) => {
    if (compareA === peakId || compareB === peakId) return;
    // Rotate comparisons
    setCompareA(compareB);
    setCompareB(peakId);
  };

  return (
    <div className="relative">
      
      {/* A. Hero Section */}
      <Hero />

      {/* B. 3D Peak Range Explorer (Asynchronous dynamic Centerpiece) */}
      <section id="explorer" className="w-full h-[65vh] md:h-[80vh] border-b border-t border-white/5 bg-[#080b13] relative overflow-hidden">
        {/* Soft background vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(11,15,26,0.95)_100%)] pointer-events-none z-10" />
        <PeakExplorerScene 
          selectedPeak={selectedPeak} 
          onSelectPeak={handleSelectPeak} 
        />
      </section>

      {/* G. Stats Dashboard Strip */}
      <StatsDashboard />

      {/* C. Peaks Grid - "The Fourteen" */}
      <PeaksGrid onSelectPeak={handleSelectPeak} />

      {/* E. Height Comparison Tool */}
      <HeightComparisonTool 
        compareA={compareA}
        setCompareA={setCompareA}
        compareB={compareB}
        setCompareB={setCompareB}
      />

      {/* F. Timeline Section - "Conquering the Giants" */}
      <AscentTimeline />

      {/* D. Peak Detail View Drawer */}
      <PeakDetailPanel 
        peak={selectedPeak} 
        onClose={() => handleSelectPeak(null)} 
        onCompare={handleCompareSelect}
      />

    </div>
  );
}

export default function Home() {
  return (
    <Suspense 
      fallback={
        <div className="w-screen h-screen flex flex-col items-center justify-center bg-night-sky space-y-4">
          <div className="w-12 h-12 border-t-2 border-r-2 border-alpenglow-rose rounded-full animate-spin" />
          <span className="text-xs font-sans tracking-[0.2em] text-ice/40 uppercase">Initialising Expedition...</span>
        </div>
      }
    >
      <SummitAtlasContent />
    </Suspense>
  );
}
