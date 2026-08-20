"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Peak } from "@/data/peaks";
import { cn, formatHeight } from "@/lib/utils";

interface PeakCardProps {
  peak: Peak;
  onSelect: (peak: Peak) => void;
}

export default function PeakCard({ peak, onSelect }: PeakCardProps) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  // 3D tilt-on-hover handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    
    // Smooth angle calculations (max 8 degrees tilt)
    const maxTilt = 8;
    setRotateY((x / (box.width / 2)) * maxTilt);
    setRotateX(-(y / (box.height / 2)) * maxTilt);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  // Custom vector silhouettes resembling actual peak contours
  const getMountainPath = (id: string) => {
    switch (id) {
      case "everest":
        return "M 0,95 L 30,70 L 45,74 L 62,20 L 76,45 L 100,95"; // West shoulder + high peak
      case "k2":
        return "M 0,95 L 50,15 L 100,95"; // Sharp symmetrical pyramid
      case "kangchenjunga":
        return "M 0,95 L 20,65 L 35,60 L 48,30 L 58,35 L 70,25 L 82,60 L 100,95"; // Massive multi-peaked ridge
      case "lhotse":
        return "M 0,95 L 25,45 L 45,43 L 65,65 L 100,95"; // Connected shoulder ridge
      case "makalu":
        return "M 0,95 L 35,60 L 50,22 L 72,55 L 100,95"; // Bold offset pyramid
      case "cho-oyu":
        return "M 0,95 L 30,55 L 52,38 L 70,41 L 82,60 L 100,95"; // Broad, dome-like slopes
      case "dhaulagiri":
        return "M 0,95 L 25,60 L 42,32 L 52,45 L 68,28 L 100,95"; // Jagged white summit
      case "manaslu":
        return "M 0,95 L 32,70 L 46,28 L 52,36 L 58,24 L 74,68 L 100,95"; // Double-pinnacled spirit mountain
      case "nanga-parbat":
        return "M 0,95 L 18,72 L 35,45 L 48,50 L 62,32 L 78,38 L 100,95"; // Massive sprawling base wall
      case "annapurna":
        return "M 0,95 L 22,50 L 32,36 L 45,55 L 60,32 L 75,45 L 100,95"; // Expansive avalanche wall
      case "gasherbrum-i":
        return "M 0,95 L 35,62 L 48,28 L 68,68 L 100,95"; // Hidden sharp pinnacle
      case "broad-peak":
        return "M 0,95 L 25,48 L 40,42 L 68,43 L 78,56 L 100,95"; // Massive flat summit ridge
      case "gasherbrum-ii":
        return "M 0,95 L 50,30 L 100,95"; // Smooth elegant pyramid
      case "shishapangma":
        return "M 0,95 L 30,72 L 52,35 L 70,58 L 100,95"; // Lower rolling crest
      default:
        return "M 0,95 L 50,30 L 100,95";
    }
  };

  const pathD = getMountainPath(peak.id);
  const isLarge = peak.rank === 1 || peak.rank === 2;

  return (
    <div
      onClick={() => onSelect(peak)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
      }}
      className={cn(
        "group relative rounded-lg border border-white/5 bg-white/[0.02] p-8 overflow-hidden flex flex-col justify-between cursor-pointer transition-shadow duration-500 hover:border-white/15 hover:shadow-[0_0_35px_rgba(232,167,92,0.03)]",
        isLarge ? "h-[360px] md:h-[480px]" : "h-[280px]"
      )}
    >
      {/* 3D Glass shine reflection */}
      <div 
        className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.02] to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          transform: "translateZ(50px)",
        }}
      />

      {/* Procedural SVG Alpenglow Mountain Silhouette Background */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 pointer-events-none">
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full scale-y-105 origin-bottom transition-transform duration-700 ease-[0.16,1,0.3,1] group-hover:scale-y-110 group-hover:scale-x-102"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`peakGrad-${peak.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E8A75C" stopOpacity="0.18" />   {/* amber */}
              <stop offset="45%" stopColor="#D97A6C" stopOpacity="0.08" />   {/* rose */}
              <stop offset="100%" stopColor="#2E6E8E" stopOpacity="0.0" />   {/* deep glacier */}
            </linearGradient>
            <linearGradient id={`strokeGrad-${peak.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(46, 110, 142, 0.15)" />
              <stop offset="50%" stopColor="rgba(217, 122, 108, 0.4)" />
              <stop offset="100%" stopColor="rgba(232, 167, 92, 0.4)" />
            </linearGradient>
          </defs>
          {/* Filled mountain Area */}
          <path d={`${pathD} L 100,100 L 0,100 Z`} fill={`url(#peakGrad-${peak.id})`} />
          {/* Outline stroke */}
          <path d={pathD} fill="none" stroke={`url(#strokeGrad-${peak.id})`} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Ghost Ranking Number Typography */}
      <span className="absolute right-6 top-2 font-bebas text-8xl md:text-9xl text-white/[0.02] group-hover:text-white/[0.04] transition-colors duration-500 pointer-events-none select-none">
        {peak.rank.toString().padStart(2, "0")}
      </span>

      {/* Top Section Metadata */}
      <div className="relative z-10 space-y-2" style={{ transform: "translateZ(30px)" }}>
        <p className="text-[10px] font-sans tracking-[0.3em] text-glacier-bright uppercase font-medium">
          {peak.location.countries.join(" · ")}
        </p>
        <h3 className={cn(
          "font-bebas tracking-wider text-ice group-hover:text-alpenglow-amber transition-colors duration-300",
          isLarge ? "text-3xl md:text-5xl" : "text-2xl"
        )}>
          {peak.name}
        </h3>
        {peak.nickname && (
          <p className="text-xs text-ice/40 italic font-sans font-light">
            &ldquo;{peak.nickname}&rdquo;
          </p>
        )}
      </div>

      {/* Bottom Section Stats & Hover Fact */}
      <div className="relative z-10 w-full" style={{ transform: "translateZ(40px)" }}>
        {/* Normal State: Height & Details */}
        <div className="flex items-end justify-between transition-opacity duration-300 group-hover:opacity-0">
          <div>
            <p className="text-[10px] font-sans tracking-widest text-ice/30 uppercase">Elevation</p>
            <p className="font-bebas text-xl text-ice tracking-wider">
              {formatHeight(peak.heightMeters)} <span className="font-sans text-xs text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
            </p>
          </div>
          <div className="flex items-center space-x-2 text-[10px] font-sans tracking-widest text-ice/40 uppercase">
            <span>Details</span>
            <ArrowRight className="w-3 h-3 text-glacier-bright" />
          </div>
        </div>

        {/* Hover State: Revealed Notable Fact */}
        <div className="absolute inset-x-0 bottom-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end pointer-events-none">
          <p className="text-[10px] font-sans tracking-widest text-alpenglow-amber uppercase mb-1">Notable Fact</p>
          <p className="text-xs text-ice/80 leading-relaxed font-sans font-light">
            {peak.notableFacts[0]}
          </p>
        </div>
      </div>
    </div>
  );
}
