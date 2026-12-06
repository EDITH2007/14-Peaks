"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Peak, peaks } from "@/data/peaks";
import Hero from "@/components/hero/Hero";
import StatsDashboard from "@/components/stats/StatsDashboard";
import PeaksGrid from "@/components/grid/PeaksGrid";
import HeightComparisonTool from "@/components/compare/HeightComparisonTool";
import AscentTimeline from "@/components/timeline/AscentTimeline";

const PeakDetailPanel = dynamic(
  () => import("@/components/detail/PeakDetailPanel"),
  { ssr: false }
);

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
  const explorerRef = useRef<HTMLElement>(null);

  // Hoisted state
  const [selectedPeak, setSelectedPeak] = useState<Peak | null>(null);
  const [compareA, setCompareA] = useState<string>("everest");
  const [compareB, setCompareB] = useState<string>("k2");
  const [shouldLoadExplorer, setShouldLoadExplorer] = useState<boolean>(false);
  const [isExplorerVisible, setIsExplorerVisible] = useState<boolean>(false);

  // Synchronize state with URL parameters for deep-linking & browser back navigation
  useEffect(() => {
    const peakSlug = searchParams?.get("peak");
    if (peakSlug) {
      const found = peaks.find((p) => p.id === peakSlug);
      if (found) {
        setSelectedPeak(found);
        setShouldLoadExplorer(true);
      }
    } else {
      setSelectedPeak(null);
    }
  }, [searchParams]);

  // Ensure mobile/desktop hardware back button closes the peak detail panel
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const peakSlug = params.get("peak");
      if (peakSlug) {
        const found = peaks.find((p) => p.id === peakSlug);
        setSelectedPeak(found ?? null);
        if (found) {
          setShouldLoadExplorer(true);
        }
      } else {
        setSelectedPeak(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Defer mounting the heavy R3F + DEM 3D Explorer until scrolled into view (or deep-linked)
  useEffect(() => {
    const el = explorerRef.current;
    if (!el) return;

    let inViewport = false;

    const handleVisibility = () => {
      setIsExplorerVisible(inViewport && !document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const observer = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? false;
        setIsExplorerVisible(inViewport && !document.hidden);
        if (inViewport) {
          setShouldLoadExplorer(true);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Handle peak selection & update URL query parameters without full page refreshes
  const handleSelectPeak = (peak: Peak | null) => {
    const wasSelected = selectedPeak !== null;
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

      if (peak && !wasSelected) {
        window.history.pushState({ peakModal: true, path: newUrl }, "", newUrl);
      } else {
        window.history.replaceState(
          peak ? { peakModal: true, path: newUrl } : null,
          "",
          newUrl
        );
      }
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

      {/* B. 3D Peak Range Explorer (Viewport-deferred dynamic Centerpiece) */}
      <section
        ref={explorerRef}
        id="explorer"
        className="w-full h-[74dvh] min-h-[480px] md:h-[80vh] border-b border-t border-white/5 bg-[#080b13] relative overflow-hidden"
      >
        {/* Soft background vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(11,15,26,0.95)_100%)] pointer-events-none z-10" />
        {shouldLoadExplorer ? (
          <PeakExplorerScene
            selectedPeak={selectedPeak}
            onSelectPeak={handleSelectPeak}
            isVisible={isExplorerVisible}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-4 bg-night-sky">
            <div className="w-10 h-10 border-t-2 border-r-2 border-alpenglow-rose rounded-full animate-spin" />
            <span className="text-[10px] font-sans tracking-[0.2em] text-ice/40 uppercase">
              Preparing 3D Topographic Atlas...
            </span>
          </div>
        )}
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
      {selectedPeak && (
        <PeakDetailPanel
          peak={selectedPeak}
          onClose={() => handleSelectPeak(null)}
          onCompare={handleCompareSelect}
        />
      )}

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
