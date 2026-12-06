"use client";

import { type ComponentRef, type MutableRefObject, type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Peak, peaks } from "@/data/peaks";
import { DemAtlas, loadDemAtlas } from "@/lib/dem";
import { cn } from "@/lib/utils";
import { ArrowUpRight, Compass, Layers, Mountain, RefreshCw } from "lucide-react";
import RegionalTerrainMesh, {
  SLAB_DEPTH,
  SLAB_WIDTH,
  latLngToSlabXZ,
  regionElevToY,
  sampleRegionWorldY,
} from "./RegionalTerrainMesh";
import PeakMassifMesh from "./PeakMassifMesh";
import { ExplorerRenderMode } from "./terrainShaders";

interface PeakLayoutItem {
  peak: Peak;
  trueX: number;
  trueZ: number;
  displayX: number;
  displayZ: number;
}

/**
 * Computes true geographic slab coordinates and applies gentle cluster-aware
 * separation so tightly grouped 8,000ers (Everest/Lhotse/Makalu and
 * K2/Broad Peak/Gasherbrums) remain distinct 3D massifs while preserving
 * their relative compass bearings and connecting to true coordinates.
 */
function computePeakLayout(allPeaks: Peak[], atlas: DemAtlas): PeakLayoutItem[] {
  const items: PeakLayoutItem[] = allPeaks.map((peak) => {
    const [trueX, trueZ] = latLngToSlabXZ(
      peak.location.coordinates.lat,
      peak.location.coordinates.lng,
      atlas.region
    );
    return {
      peak,
      trueX,
      trueZ,
      displayX: trueX,
      displayZ: trueZ,
    };
  });

  const minSep = 3.25;
  const maxX = SLAB_WIDTH / 2 - 2.1;
  const maxZ = SLAB_DEPTH / 2 - 2.1;

  for (let iter = 0; iter < 90; iter++) {
    // Gentle spring pull back toward true geographic coordinates during early iterations
    if (iter < 65) {
      for (const item of items) {
        item.displayX += (item.trueX - item.displayX) * 0.06;
        item.displayZ += (item.trueZ - item.displayZ) * 0.06;
      }
    }

    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        let dx = b.displayX - a.displayX;
        let dz = b.displayZ - a.displayZ;
        let dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < 1e-4) {
          // Deterministic tie-break preserving true lat/lng bearing
          const bdx = b.trueX - a.trueX || 0.01;
          const bdz = b.trueZ - a.trueZ || 0.01;
          const bLen = Math.sqrt(bdx * bdx + bdz * bdz) || 1;
          dx = bdx / bLen;
          dz = bdz / bLen;
          dist = 0.01;
        }

        if (dist < minSep) {
          const push = (minSep - dist) * 0.52;
          const nx = dx / dist;
          const nz = dz / dist;
          a.displayX -= nx * push;
          a.displayZ -= nz * push;
          b.displayX += nx * push;
          b.displayZ += nz * push;
        }
      }
    }

    for (const item of items) {
      item.displayX = Math.max(-maxX, Math.min(maxX, item.displayX));
      item.displayZ = Math.max(-maxZ, Math.min(maxZ, item.displayZ));
    }
  }

  return items;
}

function SnowParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      const t = state.clock.getElapsedTime();
      pointsRef.current.rotation.y = t * 0.006;
      pointsRef.current.position.y = -(t * 0.03) % 4;
    }
  });

  const positions = useMemo(() => {
    const count = 180;
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 38;
      coords[i * 3 + 1] = Math.random() * 14;
      coords[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    return coords;
  }, []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#F4F7FA"
        size={0.05}
        sizeAttenuation
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  );
}

function GraticuleOverlay({ region }: { region: DemAtlas["region"] }) {
  const labels = useMemo(() => {
    const anchors = [
      { text: "BALTORO KARAKORAM", lat: 36.25, lng: 76.2 },
      { text: "NANGA PARBAT", lat: 34.45, lng: 74.8 },
      { text: "TIBETAN PLATEAU", lat: 32.8, lng: 83.2 },
      { text: "CENTRAL HIMALAYA", lat: 27.6, lng: 82.8 },
      { text: "MAHALANGUR", lat: 27.2, lng: 87.3 },
    ];
    return anchors.map((a) => {
      const [x, z] = latLngToSlabXZ(a.lat, a.lng, region);
      const { y } = sampleRegionWorldY(region, x, z);
      return { ...a, pos: [x, y + 0.14, z] as [number, number, number] };
    });
  }, [region]);

  // Subtle lat/lng perimeter tick lines floating slightly above base slab
  const borderLine = useMemo(() => {
    const hw = SLAB_WIDTH / 2;
    const hd = SLAB_DEPTH / 2;
    const y = 0.04;
    return [
      new THREE.Vector3(-hw, y, -hd),
      new THREE.Vector3(hw, y, -hd),
      new THREE.Vector3(hw, y, hd),
      new THREE.Vector3(-hw, y, hd),
      new THREE.Vector3(-hw, y, -hd),
    ];
  }, []);

  return (
    <group>
      <Line points={borderLine} color="#2E6E8E" lineWidth={1} transparent opacity={0.35} />
      {labels.map((lbl) => (
        <Html
          key={lbl.text}
          position={lbl.pos}
          center
          distanceFactor={24}
          zIndexRange={[1, 0]}
          className="pointer-events-none select-none"
        >
          <span className="text-[7px] font-sans tracking-[0.35em] text-glacier-bright/40 uppercase whitespace-nowrap">
            {lbl.text}
          </span>
        </Html>
      ))}
    </group>
  );
}

type OrbitControlsInstance = ComponentRef<typeof OrbitControls>;

interface CameraControllerProps {
  focusedItem: PeakLayoutItem | null;
  controlsRef: RefObject<OrbitControlsInstance | null>;
  transitionTrigger: number;
  isTransitioningRef: MutableRefObject<boolean>;
}

const OVERVIEW_CAM = new THREE.Vector3(0, 14.2, 23.0);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.7, 0.8);

function CameraController({
  focusedItem,
  controlsRef,
  transitionTrigger,
  isTransitioningRef,
}: CameraControllerProps) {
  const { camera, size } = useThree();
  const desiredTargetRef = useRef(new THREE.Vector3());
  const desiredCamRef = useRef(new THREE.Vector3());
  const aspect = size.width / Math.max(size.height, 1);

  useEffect(() => {
    isTransitioningRef.current = true;
  }, [focusedItem, transitionTrigger, aspect, isTransitioningRef]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioningRef.current) {
      const desiredTarget = desiredTargetRef.current;
      const desiredCam = desiredCamRef.current;
      const isPortrait = aspect < 0.85;

      if (focusedItem) {
        const summitY =
          regionElevToY(focusedItem.peak.heightMeters) +
          0.92 +
          ((focusedItem.peak.heightMeters - 7900) / 1000) * 0.72;
        const focusScale = isPortrait ? 1.28 : 1.0;
        desiredTarget.set(
          focusedItem.displayX,
          isPortrait ? summitY * 0.35 : summitY * 0.58,
          focusedItem.displayZ
        );
        desiredCam.set(
          focusedItem.displayX + 2.6 * focusScale,
          summitY + 2.5 * focusScale,
          focusedItem.displayZ + 4.4 * focusScale
        );
      } else {
        const portraitPullback = isPortrait ? Math.min(1.6, 0.96 / Math.max(aspect, 0.45)) : 1.0;
        desiredTarget.copy(OVERVIEW_TARGET);
        desiredCam.set(
          OVERVIEW_CAM.x,
          OVERVIEW_CAM.y * (isPortrait ? portraitPullback * 0.92 : 1.0),
          OVERVIEW_CAM.z * portraitPullback
        );
      }

      controls.target.lerp(desiredTarget, 0.075);
      camera.position.lerp(desiredCam, 0.075);

      if (
        controls.target.distanceTo(desiredTarget) < 0.04 &&
        camera.position.distanceTo(desiredCam) < 0.06
      ) {
        isTransitioningRef.current = false;
      }
    }

    controls.update();
  });

  return null;
}

interface PeakExplorerSceneProps {
  selectedPeak: Peak | null;
  onSelectPeak: (peak: Peak | null) => void;
  isVisible?: boolean;
}

export default function PeakExplorerScene({ selectedPeak, onSelectPeak, isVisible = true }: PeakExplorerSceneProps) {
  const controlsRef = useRef<OrbitControlsInstance>(null);
  const isTransitioningRef = useRef<boolean>(true);
  const [atlas, setAtlas] = useState<DemAtlas | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [focusedPeak, setFocusedPeak] = useState<Peak | null>(selectedPeak);
  const [renderMode, setRenderMode] = useState<ExplorerRenderMode>("alpenglow");
  const [isRotating, setIsRotating] = useState(true);
  const [transitionTrigger, setTransitionTrigger] = useState(0);
  const isMobile = useMemo(
    () => typeof window !== "undefined" && (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches),
    []
  );

  // Warm Himalayan sunset light direction
  const sunDir = useMemo(() => new THREE.Vector3(0.76, 0.34, 0.56).normalize(), []);

  useEffect(() => {
    let mounted = true;
    loadDemAtlas()
      .then((data) => {
        if (mounted) setAtlas(data);
      })
      .catch((err) => {
        if (mounted) setLoadError(err?.message || "Failed to load terrain data");
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Sync external selection (e.g. clicking a card in PeaksGrid or URL param) into 3D focus
  useEffect(() => {
    if (selectedPeak) {
      setFocusedPeak(selectedPeak);
      setIsRotating(false);
    }
  }, [selectedPeak]);

  const layout = useMemo(() => {
    if (!atlas) return [];
    return computePeakLayout(peaks, atlas);
  }, [atlas]);

  const focusedItem = useMemo(
    () => layout.find((item) => item.peak.id === focusedPeak?.id) ?? null,
    [layout, focusedPeak]
  );

  const handleFocusPeak = (peak: Peak | null) => {
    setFocusedPeak(peak);
    setTransitionTrigger((n) => n + 1);
    if (peak) {
      setIsRotating(false);
    }
  };

  const handleReset = () => {
    setFocusedPeak(null);
    onSelectPeak(null);
    setIsRotating(true);
    setTransitionTrigger((n) => n + 1);
  };

  if (loadError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-night-sky text-ice/60 space-y-3 p-6 text-center">
        <Mountain className="w-8 h-8 text-alpenglow-rose/70" />
        <p className="text-xs font-sans tracking-widest uppercase">Unable to load topographic elevation data</p>
        <p className="text-[11px] text-ice/40">{loadError}</p>
      </div>
    );
  }

  if (!atlas) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center space-y-4 bg-night-sky">
        <div className="w-10 h-10 border-t-2 border-r-2 border-alpenglow-rose rounded-full animate-spin" />
        <span className="text-[10px] font-sans tracking-[0.2em] text-ice/40 uppercase">
          Loading NASA SRTM Terrain Mesh...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        frameloop={isVisible ? "always" : "never"}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [OVERVIEW_CAM.x, OVERVIEW_CAM.y, OVERVIEW_CAM.z], fov: 42, near: 0.2, far: 160 }}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onPointerMissed={() => {
          if (focusedPeak) {
            setFocusedPeak(null);
            setTransitionTrigger((n) => n + 1);
          }
        }}
      >
        <fog attach="fog" args={["#0B0F1A", isMobile ? 38 : 28, isMobile ? 78 : 62]} />

        <ambientLight intensity={0.35} color="#151b2e" />
        <hemisphereLight args={["#6FB8D9", "#0B0F1A", 0.55]} position={[0, 20, 0]} />
        <directionalLight position={[14, 10, 10]} intensity={1.7} color="#E8A75C" />
        <directionalLight position={[-12, 6, -10]} intensity={0.85} color="#6FB8D9" />

        {/* Continuous Real-SRTM Himalayan & Karakoram Relief Slab */}
        <RegionalTerrainMesh
          region={atlas.region}
          renderMode={renderMode}
          sunDir={sunDir}
          hasFocusedPeak={!!focusedPeak}
        />

        {/* Subtle Geographic Range Markers */}
        {!focusedPeak && <GraticuleOverlay region={atlas.region} />}

        {/* 14 Real-SRTM 3D Mountain Massifs */}
        {layout.map((item) => {
          const peakDem = atlas.peaks[item.peak.id];
          if (!peakDem) return null;
          return (
            <PeakMassifMesh
              key={item.peak.id}
              peak={item.peak}
              peakDem={peakDem}
              region={atlas.region}
              displayX={item.displayX}
              displayZ={item.displayZ}
              trueX={item.trueX}
              trueZ={item.trueZ}
              renderMode={renderMode}
              sunDir={sunDir}
              isSelected={focusedPeak?.id === item.peak.id}
              hasSelectedPeak={!!focusedPeak}
              onSelect={handleFocusPeak}
            />
          );
        })}

        <SnowParticles />

        <CameraController
          focusedItem={focusedItem}
          controlsRef={controlsRef}
          transitionTrigger={transitionTrigger}
          isTransitioningRef={isTransitioningRef}
        />

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.06}
          maxPolarAngle={Math.PI / 2 - 0.06}
          minPolarAngle={Math.PI / 10}
          minDistance={3.2}
          maxDistance={isMobile ? 54 : 38}
          autoRotate={isRotating && !focusedPeak}
          autoRotateSpeed={0.22}
          onStart={() => {
            isTransitioningRef.current = false;
            setIsRotating(false);
          }}
        />
      </Canvas>

      {/* Top-Left Title & Visualization Mode Switcher */}
      <div className="absolute top-3 left-3 right-3 sm:right-auto sm:top-4 sm:left-4 z-20 pointer-events-none sm:max-w-xs">
        <div className="bg-night-surface/90 border border-white/10 p-2.5 sm:p-3 rounded-lg backdrop-blur-md space-y-1.5 sm:space-y-1 pointer-events-auto flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:block">
            <div>
              <div className="flex items-center space-x-1.5">
                <Compass className="w-3 h-3 text-alpenglow-rose" />
                <span className="text-[8px] sm:text-[9px] font-sans tracking-widest text-alpenglow-rose uppercase font-medium">
                  3D SRTM TOPOGRAPHIC ATLAS
                </span>
              </div>
              <h4 className="font-bebas text-base sm:text-xl tracking-wider text-ice uppercase leading-none pt-0.5">
                Himalaya &amp; Karakoram
              </h4>
            </div>
            <p className="text-[9px] text-ice/45 font-sans sm:hidden">
              Drag · Pinch · Tap peak
            </p>
          </div>
          <p className="text-[10px] text-ice/50 leading-relaxed font-sans font-light hidden sm:block">
            Drag to orbit real satellite elevation massifs. Click any peak to inspect its ridges &amp; 8,000m Death Zone contour.
          </p>

          {/* Shader Render Mode Switcher */}
          <div className="pt-0.5 sm:pt-1.5 flex items-center space-x-1">
            <Layers className="w-3 h-3 text-glacier-bright/70 mr-1 hidden sm:block shrink-0" />
            {(
              [
                { id: "alpenglow", label: "Alpenglow" },
                { id: "topographic", label: "Contours" },
                { id: "lidar", label: "LiDAR" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                onClick={() => setRenderMode(mode.id)}
                className={cn(
                  "flex-1 sm:flex-initial px-2 py-1.5 sm:py-1 rounded text-[9px] font-sans tracking-wider uppercase transition-all border touch-manipulation",
                  renderMode === mode.id
                    ? "bg-alpenglow-amber/20 text-alpenglow-amber border-alpenglow-amber/50 font-medium"
                    : "bg-white/[0.03] text-ice/55 border-white/5 hover:text-ice hover:border-white/20"
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Focused Peak Telemetry HUD (Bottom card above strip on mobile, top-right on desktop) */}
      {focusedPeak && (
        <div className="absolute bottom-14 left-3 right-3 sm:bottom-auto sm:top-4 sm:right-4 sm:left-auto sm:w-72 z-20 bg-night-surface/92 border border-alpenglow-amber/30 rounded-lg backdrop-blur-md p-3 sm:p-3.5 shadow-2xl space-y-2 sm:space-y-3 pointer-events-auto">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[8px] font-sans tracking-[0.25em] text-alpenglow-amber uppercase">
                RANK #{focusedPeak.rank} · {focusedPeak.rangeName}
              </span>
              <h5 className="font-bebas text-xl sm:text-2xl tracking-wider text-ice leading-tight">
                {focusedPeak.name}
              </h5>
              <p className="text-[10px] text-ice/50 font-sans">
                {focusedPeak.localNames[0]} · {focusedPeak.location.countries.join(" / ")}
              </p>
            </div>
            <button
              onClick={handleReset}
              title="Reset to Range Overview"
              aria-label="Reset to Range Overview"
              className="p-2 sm:p-1.5 rounded border border-white/10 hover:border-alpenglow-amber/50 text-ice/60 hover:text-ice transition-colors touch-manipulation"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
            <div>
              <p className="text-[8px] tracking-widest text-ice/40 uppercase">ELEVATION</p>
              <p className="font-bebas text-sm text-alpenglow-amber">{focusedPeak.heightMeters.toLocaleString()}m</p>
            </div>
            <div>
              <p className="text-[8px] tracking-widest text-ice/40 uppercase">PROMINENCE</p>
              <p className="font-bebas text-sm text-glacier-bright">{focusedPeak.prominence.toLocaleString()}m</p>
            </div>
            <div>
              <p className="text-[8px] tracking-widest text-ice/40 uppercase">FATALITY</p>
              <p className="font-bebas text-sm text-alpenglow-rose">{focusedPeak.fatalityRatePercent}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onSelectPeak(focusedPeak)}
              className="flex-1 py-2 sm:py-1.5 px-3 rounded bg-alpenglow-amber text-night-sky hover:bg-alpenglow-amber/90 text-[10px] font-sans font-semibold tracking-widest uppercase flex items-center justify-center space-x-1 transition-colors touch-manipulation"
            >
              <span>Expedition Archive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleReset}
              className="py-2 sm:py-1.5 px-2.5 rounded border border-white/10 hover:border-white/30 text-ice/70 hover:text-ice text-[9px] font-sans tracking-widest uppercase transition-colors touch-manipulation"
            >
              Overview
            </button>
          </div>
        </div>
      )}

      {/* Bottom 14-Peak Quick-Focus Strip */}
      <div className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-5xl pointer-events-auto">
        <div className="bg-night-surface/85 border border-white/10 rounded-lg backdrop-blur-md px-2 py-1.5 flex items-center space-x-1.5 overflow-x-auto no-scrollbar touch-pan-x">
          <button
            onClick={handleReset}
            className={cn(
              "px-2.5 py-1.5 sm:py-1 rounded text-[9px] font-sans tracking-widest uppercase whitespace-nowrap transition-all border shrink-0 touch-manipulation",
              !focusedPeak
                ? "bg-glacier-bright/20 text-glacier-bright border-glacier-bright/50 font-medium"
                : "bg-white/[0.02] text-ice/50 border-white/5 hover:text-ice"
            )}
          >
            All 14 Range
          </button>
          <div className="w-[1px] h-4 bg-white/10 shrink-0" />
          {peaks.map((peak) => {
            const active = focusedPeak?.id === peak.id;
            return (
              <button
                key={peak.id}
                onClick={() => handleFocusPeak(peak)}
                className={cn(
                  "px-2.5 py-1.5 sm:py-1 rounded text-[9px] font-sans tracking-wider uppercase whitespace-nowrap transition-all border shrink-0 flex items-center space-x-1 touch-manipulation",
                  active
                    ? "bg-alpenglow-amber/20 text-alpenglow-amber border-alpenglow-amber/60 font-medium"
                    : "bg-white/[0.02] text-ice/55 border-white/5 hover:text-ice hover:border-white/20"
                )}
              >
                <span className="text-[8px] opacity-60">#{peak.rank}</span>
                <span>{peak.name.replace("Mount ", "")}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
