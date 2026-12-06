"use client";

import { useMemo, useRef } from "react";
import Image from "next/image";
import { ArrowRight, Skull, ShieldCheck, AlertTriangle, Compass, Info } from "lucide-react";
import { Peak } from "@/data/peaks";
import { cn, formatHeight } from "@/lib/utils";
import { getPeakWeather } from "@/lib/weather";

interface PeakCardProps {
  peak: Peak;
  onSelect: (peak: Peak) => void;
}

export default function PeakCard({ peak, onSelect }: PeakCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const weather = useMemo(
    () => getPeakWeather(peak.id, peak.heightMeters),
    [peak.id, peak.heightMeters]
  );

  // 3D tilt-on-hover handler via direct DOM transform (zero React re-renders)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card || e.pointerType === "touch") return;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;

    const maxTilt = 8;
    const ry = (x / (box.width / 2)) * maxTilt;
    const rx = -(y / (box.height / 2)) * maxTilt;
    card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    }
  };

  // Custom visual components for each peak in the Bento Grid
  const renderCardContent = () => {
    switch (peak.id) {
      case "everest":
        return (
          <div className="flex h-full w-full flex-col md:flex-row justify-between gap-4">
            {/* Left Info Column */}
            <div className="flex-1 flex flex-col justify-between h-full z-10">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-alpenglow-rose/25 text-alpenglow-rose text-[9px] font-sans tracking-widest font-semibold uppercase">
                    Rank #01
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-5xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <div className="space-y-0.5">
                  <p className="text-[11px] text-ice/60 font-sans">
                    Local: <span className="font-medium text-ice/85">{peak.localNames.join(" / ")}</span>
                  </p>
                  {peak.nickname && (
                    <p className="text-xs text-ice/40 italic font-sans font-light">
                      &ldquo;{peak.nickname}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Everest Stats */}
              <div className="mt-4 space-y-2 border-t border-white/5 pt-3">
                <div className="flex justify-between text-[10px] font-sans tracking-widest text-ice/50 uppercase">
                  <span>Season</span>
                  <span className="text-ice/80">{peak.climbingSeason.split(" ")[0]}</span>
                </div>
                <div className="flex justify-between text-[10px] font-sans tracking-widest text-ice/50 uppercase">
                  <span>Winter Ascent</span>
                  <span className="text-ice/80">1980 (Wielicki)</span>
                </div>
              </div>
            </div>

            {/* Right Visual Column (Elevation Chart) */}
            <div className="hidden sm:flex flex-col justify-center items-center flex-1 z-10 h-full pl-4 border-l border-white/5">
              <p className="text-[9px] font-sans tracking-widest text-ice/30 uppercase mb-3 text-center">
                Route Elevation Profile
              </p>
              <svg viewBox="0 0 200 120" className="w-full max-w-[180px] h-auto overflow-visible">
                <defs>
                  <linearGradient id="everestGrad" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#2E6E8E" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#D97A6C" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                {/* Mountain Path */}
                <path
                  d="M 10 110 Q 60 90 90 70 T 150 40 T 190 15"
                  fill="none"
                  stroke="url(#everestGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_8px_rgba(217,122,108,0.5)]"
                />
                {/* Markers */}
                <circle cx="10" cy="110" r="3" fill="#2E6E8E" />
                <text x="15" y="114" className="text-[7px] fill-ice/50 font-sans">Base (5.3k)</text>

                <circle cx="90" cy="70" r="3" fill="#6FB8D9" />
                <text x="96" y="74" className="text-[7px] fill-ice/50 font-sans">C2 (6.4k)</text>

                <circle cx="150" cy="40" r="3" fill="#E8A75C" />
                <text x="156" y="44" className="text-[7px] fill-ice/50 font-sans">C4 (7.9k)</text>

                <circle cx="190" cy="15" r="3" fill="#D97A6C" />
                <text x="140" y="10" className="text-[8px] fill-alpenglow-rose font-bold font-sans">Summit (8.8k)</text>
              </svg>
            </div>
          </div>
        );

      case "k2":
        return (
          <div className="flex h-full w-full justify-between items-center z-10 gap-3 sm:gap-6">
            <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="px-2 py-0.5 rounded bg-risk/20 text-risk text-[9px] font-sans tracking-widest font-semibold uppercase">
                    Rank #02
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.2em] sm:tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-4xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <p className="text-xs text-ice/50 italic font-sans font-light">
                  &ldquo;{peak.nickname}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-2 space-y-1">
                <p className="text-[10px] text-ice/40 font-sans leading-relaxed">
                  First Winter Ascent: <span className="text-ice/80 font-medium">2021 (Nirmal Purja &amp; Team)</span>
                </p>
              </div>
            </div>

            {/* Fatality rate radial gauge */}
            <div className="flex flex-col items-center justify-center space-y-2 pl-3 sm:pl-4 border-l border-white/5 min-w-[84px] sm:min-w-[100px] shrink-0">
              <div className="relative w-16 h-16">
                <svg viewBox="0 0 80 80" className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="rgba(255,255,255,0.03)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="#B4483E"
                    strokeWidth="5"
                    strokeDasharray="201"
                    strokeDashoffset={201 - (201 * 23) / 100}
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_4px_rgba(180,72,62,0.4)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-bebas text-lg text-risk leading-none">23%</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[8px] font-sans tracking-widest text-risk font-semibold uppercase">Fatality Rate</p>
                <p className="text-[7px] font-sans text-ice/30 uppercase mt-0.5">Extreme Danger</p>
              </div>
            </div>
          </div>
        );

      case "kangchenjunga":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #03</span>
                <span className="text-[8px] font-sans text-ice/30 uppercase font-light">27.70° N, 88.14° E</span>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
              <p className="text-[10px] text-ice/60 font-sans tracking-wider leading-relaxed">
                {peak.localNames[0]}
              </p>
            </div>

            {/* Five points decoration for the five treasures of snow */}
            <div className="my-2 py-2 flex justify-center space-x-1.5 border-y border-white/5">
              {[1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-ice/20 group-hover:bg-alpenglow-amber/50 transition-colors duration-300"
                  style={{ transitionDelay: `${i * 50}ms` }}
                />
              ))}
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "lhotse":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #04</span>
                <span className="px-1.5 py-0.5 rounded bg-white/[0.05] text-ice/60 text-[8px] font-sans tracking-widest uppercase">
                  South Peak
                </span>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
            </div>

            {/* Everest & Lhotse col connection diagram */}
            <div className="flex flex-col items-center py-2">
              <svg viewBox="0 0 100 45" className="w-full max-w-[90px] h-auto overflow-visible">
                {/* Everest peak (left) */}
                <path d="M 5 40 L 30 10 L 45 35" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* Lhotse peak (right) */}
                <path d="M 45 35 L 60 15 L 90 40" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" className="stroke-glacier-bright" />
                {/* South Col Connector */}
                <circle cx="45" cy="35" r="2.5" fill="#E8A75C" className="animate-pulse" />
                <line x1="30" y1="10" x2="45" y2="35" stroke="#E8A75C" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="60" y1="15" x2="45" y2="35" stroke="#E8A75C" strokeWidth="1" strokeDasharray="2,2" />
                <text x="25" y="44" className="text-[6px] fill-ice/40 font-sans">South Col (7.9k)</text>
              </svg>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "makalu":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #05</span>
                <span className="text-[8px] font-sans text-ice/30 uppercase">Mahalangur</span>
              </div>
              <h3 className="font-bebas text-3xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
              <p className="text-xs text-ice/50 italic font-sans font-light">
                &ldquo;{peak.nickname}&rdquo;
              </p>
            </div>

            {/* Technical difficulty level vertical dots */}
            <div className="flex flex-col items-center py-3 md:py-6 space-y-2 border-y border-white/5 my-2 md:my-4">
              <span className="text-[8px] font-sans tracking-widest text-ice/40 uppercase mb-1">
                Difficulty: {peak.difficulty}/5
              </span>
              <div className="flex flex-col space-y-1">
                {[5, 4, 3, 2, 1].map((dot) => (
                  <div
                    key={dot}
                    className={cn(
                      "w-8 h-2.5 rounded transition-all duration-300",
                      dot <= peak.difficulty
                        ? "bg-gradient-to-r from-alpenglow-amber to-alpenglow-rose opacity-80"
                        : "bg-white/5"
                    )}
                  />
                ))}
              </div>
              <span className="text-[8px] font-sans text-ice/30 uppercase mt-1">Granite Pyramid</span>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-2xl text-ice tracking-wider">
                {formatHeight(peak.heightMeters)}
              </p>
              <p className="text-xs text-ice/40 font-sans font-light mt-0.5">
                {peak.heightFeet.toLocaleString()} ft
              </p>
            </div>
          </div>
        );

      case "cho-oyu":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #06</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-sans tracking-widest uppercase font-semibold">
                  Safest 8000er
                </span>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
              <p className="text-xs text-glacier-bright/70 italic font-sans font-light">
                &ldquo;{peak.nickname}&rdquo;
              </p>
            </div>

            <div className="my-2 py-2 flex flex-col items-center justify-center border-y border-white/5">
              <div className="flex items-center space-x-1.5 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-bebas text-lg">1.4%</span>
                <span className="text-[8px] font-sans text-ice/40 uppercase tracking-widest">Fatality</span>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "dhaulagiri":
        return (
          <div className="flex h-full w-full justify-between items-center z-10 gap-6">
            <div className="flex-1 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-white/[0.05] text-ice/60 text-[9px] font-sans tracking-widest font-medium uppercase">
                    Rank #07
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-4xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <p className="text-xs text-ice/50 italic font-sans font-light">
                  &ldquo;{peak.nickname}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-2">
                <p className="text-[10px] text-ice/40 font-sans leading-relaxed">
                  Separated from Annapurna by the deepest gorge in the world.
                </p>
              </div>
            </div>

            {/* Gorge vertical drop diagram */}
            <div className="hidden sm:flex flex-col items-center justify-center space-y-2 pl-4 border-l border-white/5 min-w-[140px] h-full">
              <span className="text-[8px] font-sans tracking-widest text-ice/40 uppercase">Gorge Altitude Delta</span>
              <svg viewBox="0 0 120 70" className="w-full max-w-[120px] h-auto overflow-visible">
                {/* Left Peak (Dhaulagiri 8167m) */}
                <path d="M 5 60 L 30 10 L 55 65" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                {/* Right Peak (Annapurna 8091m) */}
                <path d="M 65 65 L 90 12 L 115 60" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

                {/* Deep Valley floor */}
                <circle cx="60" cy="65" r="2" fill="#E8A75C" />

                {/* Depth Indicators */}
                <line x1="30" y1="10" x2="30" y2="65" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="30" y1="65" x2="60" y2="65" stroke="#E8A75C" strokeWidth="1" strokeDasharray="2,2" />

                {/* Drop Delta arrow */}
                <line x1="30" y1="12" x2="30" y2="63" stroke="#6FB8D9" strokeWidth="1" />
                <polygon points="30,12 28,17 32,17" fill="#6FB8D9" />
                <polygon points="30,63 28,58 32,58" fill="#6FB8D9" />

                <text x="35" y="40" className="text-[6px] fill-glacier-bright font-bold font-sans">~6.8k drop</text>
              </svg>
            </div>
          </div>
        );

      case "manaslu":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #08</span>
                <span className="text-[8px] font-sans text-ice/30 uppercase">Gorkha</span>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
              <p className="text-xs text-ice/50 italic font-sans font-light">
                &ldquo;{peak.nickname}&rdquo;
              </p>
            </div>

            {/* Soul / intellect connection text design */}
            <div className="my-1 py-1.5 px-2 rounded bg-white/[0.02] border border-white/5 flex flex-col justify-center items-center">
              <span className="text-[7px] font-sans tracking-[0.2em] text-alpenglow-rose uppercase font-medium">Sanskrit Origin</span>
              <span className="text-[10px] font-sans font-semibold text-ice/85 mt-0.5">Manasa (Soul/Spirit)</span>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "nanga-parbat":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #09</span>
                <span className="text-[8px] font-sans text-risk/80 font-bold uppercase tracking-wider">Killer Mountain</span>
              </div>
              <h3 className="font-bebas text-3xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
            </div>

            {/* Rupal face height scale chart (4600m) vs El Capitan (900m) */}
            <div className="flex flex-col items-center py-2.5 md:py-4 border-y border-white/5 my-2 md:my-4">
              <span className="text-[8px] font-sans tracking-widest text-ice/40 uppercase mb-2">
                Rupal Face Scale (4.6k)
              </span>
              <svg viewBox="0 0 100 80" className="w-full max-w-[100px] h-auto overflow-visible">
                {/* Scale Line */}
                <line x1="20" y1="75" x2="20" y2="10" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* Ticks */}
                <line x1="17" y1="75" x2="23" y2="75" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
                <text x="8" y="77" className="text-[5px] fill-ice/30 font-sans">0m</text>

                <line x1="17" y1="60" x2="23" y2="60" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <text x="8" y="62" className="text-[5px] fill-ice/30 font-sans">1k</text>

                <line x1="17" y1="45" x2="23" y2="45" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <text x="8" y="47" className="text-[5px] fill-ice/30 font-sans">2k</text>

                <line x1="17" y1="30" x2="23" y2="30" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <text x="8" y="32" className="text-[5px] fill-ice/30 font-sans">3k</text>

                <line x1="17" y1="15" x2="23" y2="15" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <text x="8" y="17" className="text-[5px] fill-ice/30 font-sans">4k</text>

                <circle cx="20" cy="10" r="2" fill="#D97A6C" />
                <text x="8" y="7" className="text-[5px] fill-alpenglow-rose font-bold font-sans">4.6k</text>

                {/* Rupal Face Wall (vertical red fill) */}
                <rect x="25" y="10" width="8" height="65" fill="url(#rupalGrad)" opacity="0.3" className="group-hover:opacity-50 transition-opacity duration-300" />

                {/* El Capitan block for size comparison */}
                <rect x="55" y="62" width="6" height="13" fill="#6FB8D9" opacity="0.4" />
                <line x1="53" y1="62" x2="63" y2="62" stroke="#6FB8D9" strokeWidth="0.5" />
                <text x="65" y="66" className="text-[4px] fill-glacier-bright font-sans">El Cap (900m)</text>

                <defs>
                  <linearGradient id="rupalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D97A6C" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-2xl text-ice tracking-wider">
                {formatHeight(peak.heightMeters)}
              </p>
              <p className="text-[10px] text-ice/50 font-sans font-light mt-0.5">
                {peak.heightFeet.toLocaleString()} ft
              </p>
            </div>
          </div>
        );

      case "annapurna":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10 text-risk">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-sans text-risk/60 tracking-widest">Rank #10</span>
                <div className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-risk/20 text-risk text-[8px] font-sans tracking-widest uppercase font-semibold">
                  <AlertTriangle className="w-2.5 h-2.5 text-risk animate-pulse" />
                  <span>Danger</span>
                </div>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-risk transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
            </div>

            <div className="my-1.5 py-1 px-2.5 rounded bg-risk/5 border border-risk/10 flex flex-col items-center">
              <div className="flex items-center space-x-1">
                <Skull className="w-3.5 h-3.5 text-risk" />
                <span className="font-bebas text-lg text-risk">32.0%</span>
              </div>
              <span className="text-[8px] font-sans text-risk/70 uppercase tracking-widest font-medium">Death Ratio</span>
            </div>

            <div>
              <p className="text-[9px] font-sans text-risk/40 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/40 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "gasherbrum-i":
        return (
          <div className="flex h-full w-full justify-between items-center z-10 gap-3 sm:gap-6">
            <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="px-2 py-0.5 rounded bg-white/[0.05] text-ice/60 text-[9px] font-sans tracking-widest font-medium uppercase">
                    Rank #11
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.2em] sm:tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-4xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <p className="text-xs text-ice/50 italic font-sans font-light">
                  &ldquo;{peak.nickname || "Hidden Peak"}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-2">
                <p className="text-[10px] text-ice/40 font-sans leading-relaxed">
                  <span className="hidden md:inline">Hover to dissolve the mountain fog &amp; reveal base details.</span>
                  <span className="md:hidden">Tap to dissolve the Karakoram fog &amp; inspect peak profile.</span>
                </p>
              </div>
            </div>

            {/* Fog icon / status */}
            <div className="flex flex-col items-center justify-center space-y-1.5 pl-3 sm:pl-4 border-l border-white/5 min-w-[78px] sm:min-w-[100px] shrink-0 text-center">
              <div className="w-10 h-10 rounded-full bg-white/[0.02] border border-white/10 flex items-center justify-center group-hover:border-alpenglow-amber/35 group-hover:bg-alpenglow-amber/5 transition-all duration-500">
                <Compass className="w-5 h-5 text-ice/50 group-hover:text-alpenglow-amber transition-colors duration-500" />
              </div>
              <p className="text-[8px] font-sans tracking-widest text-ice/40 uppercase group-hover:text-alpenglow-amber transition-colors duration-500 font-semibold">
                Hidden Peak
              </p>
            </div>
          </div>
        );

      case "broad-peak":
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #12</span>
                <span className="text-[8px] font-sans text-ice/30 uppercase">Karakoram</span>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
            </div>

            {/* Horizontal ridge crossing vector */}
            <div className="my-2 py-2 flex flex-col items-center justify-center border-y border-white/5">
              <span className="text-[8px] font-sans tracking-widest text-ice/40 uppercase mb-1">
                2km Ridge Crossing
              </span>
              <svg viewBox="0 0 100 25" className="w-full max-w-[90px] h-auto overflow-visible">
                <path d="M 5 20 C 25 15, 35 15, 45 10 C 55 5, 65 15, 95 18" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                <path d="M 45 10 C 55 5, 65 15, 95 18" fill="none" stroke="#E8A75C" strokeWidth="1.5" strokeDasharray="1.5,1.5" />
                <circle cx="45" cy="10" r="2" fill="#6FB8D9" />
                <circle cx="55" cy="5" r="2.5" fill="#D97A6C" />
                <text x="58" y="4.5" className="text-[5px] fill-alpenglow-rose font-bold font-sans">Summit</text>
              </svg>
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );

      case "gasherbrum-ii":
        return (
          <div className="flex h-full w-full justify-between items-center z-10 gap-6">
            <div className="flex-1 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-white/[0.05] text-ice/60 text-[9px] font-sans tracking-widest font-medium uppercase">
                    Rank #13
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-4xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <p className="text-xs text-ice/50 italic font-sans font-light">
                  &ldquo;{peak.nickname || "Black Pyramid"}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-2">
                <p className="text-[10px] text-ice/40 font-sans leading-relaxed">
                  Symmetrical snow pyramid offering direct technical climbing routes.
                </p>
              </div>
            </div>

            {/* Symmetrical wireframe pyramid SVG */}
            <div className="hidden sm:flex flex-col items-center justify-center pl-4 border-l border-white/5 min-w-[110px] h-full">
              <svg viewBox="0 0 80 80" className="w-full max-w-[80px] h-auto overflow-visible">
                <ellipse cx="40" cy="65" rx="30" ry="10" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <polygon points="40,15 10,65 40,75" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <polygon points="40,15 40,75 70,65" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1" className="stroke-glacier-bright" />
                <polygon points="40,15 10,65 70,65" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                <circle cx="40" cy="15" r="2.5" fill="#E8A75C" />
              </svg>
            </div>
          </div>
        );

      case "shishapangma":
        return (
          <div className="flex h-full w-full justify-between items-center z-10 gap-3 sm:gap-6">
            <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="px-2 py-0.5 rounded bg-white/[0.05] text-ice/60 text-[9px] font-sans tracking-widest font-medium uppercase">
                    Rank #14
                  </span>
                  <p className="text-[10px] font-sans tracking-[0.2em] sm:tracking-[0.3em] text-glacier-bright uppercase font-medium">
                    {peak.location.countries.join(" · ")}
                  </p>
                </div>
                <h3 className="font-bebas tracking-wider text-ice text-3xl md:text-4xl group-hover:text-alpenglow-amber transition-colors duration-300">
                  {peak.name}
                </h3>
                <p className="text-xs text-ice/50 italic font-sans font-light">
                  &ldquo;{peak.nickname || "Gosainthan"}&rdquo;
                </p>
              </div>

              <div className="border-t border-white/5 pt-3 mt-2">
                <p className="text-[10px] text-ice/40 font-sans leading-relaxed">
                  Only 8000er completely in China. Closed for decades, summited last (1964).
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-1.5 pl-3 sm:pl-4 border-l border-white/5 min-w-[78px] sm:min-w-[100px] shrink-0 text-center">
              <div className="w-10 h-10 rounded-full bg-white/[0.02] border border-white/10 flex items-center justify-center group-hover:border-alpenglow-rose/35 group-hover:bg-alpenglow-rose/5 transition-all duration-500">
                <Info className="w-5 h-5 text-ice/50 group-hover:text-alpenglow-rose transition-colors duration-500" />
              </div>
              <p className="text-[8px] font-sans tracking-widest text-ice/40 uppercase group-hover:text-alpenglow-rose transition-colors duration-500 font-semibold">
                Tibet Exclusive
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col justify-between h-full w-full z-10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-sans text-ice/40 tracking-widest">Rank #{peak.rank.toString().padStart(2, "0")}</span>
                <p className="text-[10px] font-sans tracking-[0.2em] text-glacier-bright uppercase font-medium">
                  {peak.location.countries.join(" · ")}
                </p>
              </div>
              <h3 className="font-bebas text-2xl text-ice group-hover:text-alpenglow-amber transition-colors duration-300 tracking-wider">
                {peak.name}
              </h3>
              {peak.nickname && (
                <p className="text-xs text-ice/40 italic font-sans font-light">
                  &ldquo;{peak.nickname}&rdquo;
                </p>
              )}
            </div>

            <div>
              <p className="text-[9px] font-sans text-ice/30 tracking-widest uppercase">Elevation</p>
              <p className="font-bebas text-lg text-ice tracking-wider">
                {formatHeight(peak.heightMeters)} <span className="font-sans text-[10px] text-ice/50 font-light">/ {peak.heightFeet.toLocaleString()}ft</span>
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={() => onSelect(peak)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transformStyle: "preserve-3d",
        transform: "perspective(1000px) rotateX(0deg) rotateY(0deg)",
      }}
      className={cn(
        "group relative rounded-xl border border-white/5 bg-white/[0.02] p-5 sm:p-6 overflow-hidden flex flex-col justify-between cursor-pointer transition-[border-color,box-shadow,transform] duration-500 hover:border-white/15 hover:shadow-[0_0_35px_rgba(232,167,92,0.03)] active:scale-[0.99] h-full w-full select-none touch-manipulation",
        peak.id === "annapurna" ? "border-risk/20 hover:border-risk/50 hover:shadow-[0_0_35px_rgba(180,72,62,0.08)]" : ""
      )}
    >
      {/* 3D Glass shine reflection */}
      <div
        className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.01] to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          transform: "translateZ(50px)",
        }}
      />

      {/* Actual Mountain Photo Background with transitions */}
      <div
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden transition-transform duration-700 ease-[0.16,1,0.3,1] group-hover:scale-105"
        style={{ transform: "translateZ(-10px)" }}
      >
        <Image
          src={peak.imageUrl}
          alt={peak.name}
          fill
          loading="lazy"
          quality={75}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={cn(
            "object-cover opacity-50 group-hover:opacity-75 transition-all duration-700 ease-out contrast-110 brightness-[0.7] group-hover:brightness-[0.8]",
            peak.id === "gasherbrum-i" ? "blur-[6px] group-hover:blur-0 transition-all duration-700" : ""
          )}
        />
        {/* Cinematic dark gradients overlay to blend image into background and protect text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1A] via-[#0B0F1A]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F1A]/80 via-[#0B0F1A]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F1A]/40 via-transparent to-[#0B0F1A]/40" />

        {/* Glow color wash overlay on card hover */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-tr opacity-0 group-hover:opacity-100 transition-opacity duration-700",
          peak.id === "cho-oyu"
            ? "from-glacier-bright/15 via-transparent to-glacier-bright/15"
            : peak.id === "annapurna"
              ? "from-risk/15 via-transparent to-risk/15"
              : "from-alpenglow-rose/10 via-transparent to-alpenglow-amber/10"
        )} />
      </div>

      {/* Ghost Ranking Number Typography */}
      <span className="absolute right-4 top-0.5 font-bebas text-7xl md:text-8xl text-white/[0.015] group-hover:text-white/[0.035] transition-colors duration-500 pointer-events-none select-none">
        {peak.rank.toString().padStart(2, "0")}
      </span>

      {/* Custom Widget Content Render */}
      <div className="relative z-10 w-full h-full" style={{ transform: "translateZ(30px)" }}>
        {renderCardContent()}
      </div>

      {/* Subtle Touch Tap Cue (Mobile-only, non-intrusive) */}
      <div className="md:hidden absolute bottom-3 right-3 z-20 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-night-sky/75 border border-white/10 text-[8px] font-sans tracking-widest text-ice/55 uppercase pointer-events-none">
        <span>Inspect</span>
        <ArrowRight className="w-2.5 h-2.5 text-glacier-bright" />
      </div>

      {/* Bottom Section Hover-revealed Notable Fact Overlay (Desktop hover) */}
      <div
        className="hidden md:flex absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0F1A] via-[#0B0F1A]/95 to-transparent pt-10 p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-col justify-end pointer-events-none z-20"
        style={{ transform: "translateZ(40px)" }}
      >
        <div className="flex justify-between items-center mb-1">
          <p className={cn(
            "text-[9px] font-sans tracking-widest uppercase",
            peak.id === "annapurna" ? "text-risk" : "text-alpenglow-amber"
          )}>
            Notable Fact
          </p>
          <span className="text-[9px] font-sans text-ice/50 font-light">
            Climate: {weather.tempC}°C · {weather.condition}
          </span>
        </div>
        <p className="text-xs text-ice/85 leading-relaxed font-sans font-light">
          {peak.notableFacts[0]}
        </p>

        <div className="flex items-center space-x-1 mt-2.5 text-[8px] font-sans tracking-widest text-ice/30 uppercase">
          <span>Click to explore 3D peak</span>
          <ArrowRight className="w-2.5 h-2.5 text-glacier-bright" />
        </div>
      </div>
    </div>
  );
}
