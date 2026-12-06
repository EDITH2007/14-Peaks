"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { Peak } from "@/data/peaks";
import { PeakDem, RegionDem } from "@/lib/dem";
import { cn } from "@/lib/utils";
import { getPeakWeather } from "@/lib/weather";
import { regionElevToY, sampleRegionWorldY } from "./RegionalTerrainMesh";
import {
  TERRAIN_VERTEX_SHADER,
  TERRAIN_FRAGMENT_SHADER,
  ExplorerRenderMode,
  RENDER_MODE_INDEX,
} from "./terrainShaders";

export const MASSIF_SPAN = 3.9;

interface PeakMassifMeshProps {
  peak: Peak;
  peakDem: PeakDem;
  region: RegionDem;
  displayX: number;
  displayZ: number;
  trueX: number;
  trueZ: number;
  renderMode: ExplorerRenderMode;
  sunDir: THREE.Vector3;
  isSelected: boolean;
  hasSelectedPeak: boolean;
  onSelect: (peak: Peak) => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function PeakMassifMesh({
  peak,
  peakDem,
  region,
  displayX,
  displayZ,
  trueX,
  trueZ,
  renderMode,
  sunDir,
  isSelected,
  hasSelectedPeak,
  onSelect,
}: PeakMassifMeshProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  const weather = useMemo(() => getPeakWeather(peak.id, peak.heightMeters), [peak.id, peak.heightMeters]);

  const { geometry, summitPos, trueAnchorY, offsetDist } = useMemo(() => {
    const N = peakDem.gridSize;
    const geom = new THREE.PlaneGeometry(MASSIF_SPAN, MASSIF_SPAN, N - 1, N - 1);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const elevAttr = new Float32Array(pos.count);
    const edgeAttr = new Float32Array(pos.count);

    const half = MASSIF_SPAN / 2;
    const centerUnder = sampleRegionWorldY(region, displayX, displayZ);
    const localMin = peakDem.minElev;

    // Measure the target peak's own summit elevation near the patch center (r < 0.18)
    // so neighboring giants (e.g. Everest inside Lhotse's patch, K2 inside Broad Peak's)
    // don't skew height calibration or steal the summit pin.
    let centerRawMax = 6500;
    for (let i = 0; i < pos.count; i++) {
      const nx = pos.getX(i) / half;
      const nz = pos.getZ(i) / half;
      const r = Math.sqrt(nx * nx + nz * nz);
      if (r < 0.18 && peakDem.elevations[i] > centerRawMax) {
        centerRawMax = peakDem.elevations[i];
      }
    }

    const summitTargetY =
      regionElevToY(peak.heightMeters) + 0.92 + ((peak.heightMeters - 7900) / 1000) * 0.72;

    let bestY = -Infinity;
    let bestX = 0;
    let bestZ = 0;

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = displayX + lx;
      const wz = displayZ + lz;

      const under = sampleRegionWorldY(region, wx, wz);

      const nx = lx / half;
      const nz = lz / half;
      const r = Math.sqrt(nx * nx + nz * nz);
      const edgeFade = 1.0 - smoothstep(0.36, 0.96, r);

      const rawElev = peakDem.elevations[i];
      // Calibrate upper crest elevations so the target peak reaches its exact official altitude
      let calibratedElev = rawElev;
      if (rawElev > 6000 && centerRawMax > 6000) {
        const crestT = (rawElev - 6000) / (centerRawMax - 6000);
        calibratedElev = Math.min(peak.heightMeters, 6000 + crestT * (peak.heightMeters - 6000));
      }

      const normH = Math.max(0, (calibratedElev - localMin) / Math.max(peak.heightMeters - localMin, 1200));
      const baseFloor = Math.max(under.y, centerUnder.y * 0.78);
      const peakCoreY = baseFloor + Math.pow(normH, 1.04) * Math.max(1.35, summitTargetY - baseFloor);
      const finalY = under.y + (peakCoreY - under.y) * edgeFade + 0.012 * edgeFade;

      pos.setY(i, finalY);
      elevAttr[i] = under.elev + (calibratedElev - under.elev) * edgeFade;
      edgeAttr[i] = edgeFade;

      if (r < 0.22 && finalY > bestY) {
        bestY = finalY;
        bestX = lx;
        bestZ = lz;
      }
    }

    geom.setAttribute("aElevation", new THREE.BufferAttribute(elevAttr, 1));
    geom.setAttribute("aEdgeFade", new THREE.BufferAttribute(edgeAttr, 1));
    geom.computeVertexNormals();

    const trueUnder = sampleRegionWorldY(region, trueX, trueZ);
    const dx = displayX - trueX;
    const dz = displayZ - trueZ;

    return {
      geometry: geom,
      summitPos: new THREE.Vector3(bestX, bestY, bestZ),
      trueAnchorY: trueUnder.y + 0.03,
      offsetDist: Math.sqrt(dx * dx + dz * dz),
    };
  }, [peak, peakDem, region, displayX, displayZ, trueX, trueZ]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uSunDir: { value: sunDir.clone() },
      uTime: { value: 0 },
      uRenderMode: { value: RENDER_MODE_INDEX[renderMode] },
      uSelected: { value: 0 },
      uHovered: { value: 0 },
      uDimmed: { value: 0 },
      uIsMassif: { value: 1 },
      uGridScale: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = elapsed;
      matRef.current.uniforms.uSunDir.value.copy(sunDir);
      matRef.current.uniforms.uRenderMode.value = RENDER_MODE_INDEX[renderMode];
      matRef.current.uniforms.uSelected.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uSelected.value,
        isSelected ? 1.0 : 0.0,
        0.12
      );
      matRef.current.uniforms.uHovered.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uHovered.value,
        isHovered ? 1.0 : 0.0,
        0.15
      );
      const shouldDim = hasSelectedPeak && !isSelected ? 1.0 : 0.0;
      matRef.current.uniforms.uDimmed.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uDimmed.value,
        shouldDim,
        0.08
      );
    }

    if (isSelected && ringRef.current) {
      const cycle = (elapsed * 0.9) % 1.0;
      const s = 1.0 + cycle * 2.2;
      ringRef.current.scale.set(s, s, 1);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1.0 - cycle) * 0.85;
    }

    if (isSelected && beaconRef.current) {
      const pulse = 0.8 + Math.sin(elapsed * 3.5) * 0.2;
      beaconRef.current.scale.set(pulse, 1, pulse);
      const mat = beaconRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.45 + Math.sin(elapsed * 2.2) * 0.15;
    }
  });

  const connectorPoints = useMemo(() => {
    if (offsetDist < 0.25) return null;
    const start = new THREE.Vector3(trueX - displayX, trueAnchorY, trueZ - displayZ);
    const end = new THREE.Vector3(summitPos.x, summitPos.y + 0.05, summitPos.z);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = Math.max(start.y, end.y) + 0.45;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return curve.getPoints(20);
  }, [offsetDist, trueX, trueZ, displayX, displayZ, trueAnchorY, summitPos]);

  return (
    <group position={[displayX, 0, displayZ]}>
      {/* High-resolution Real SRTM DEM Massif */}
      <mesh
        geometry={geometry}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(peak);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "touch") {
            setIsHovered(true);
            document.body.style.cursor = "pointer";
          }
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setIsHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <shaderMaterial
          ref={matRef}
          vertexShader={TERRAIN_VERTEX_SHADER}
          fragmentShader={TERRAIN_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
        />
      </mesh>

      {/* Geodesic Connector to exact geographic lat/lng anchor when cluster-spread */}
      {connectorPoints && (isSelected || isHovered || !hasSelectedPeak) && (
        <group>
          <Line
            points={connectorPoints}
            color={isSelected ? "#E8A75C" : isHovered ? "#D97A6C" : "#6FB8D9"}
            lineWidth={isSelected ? 1.5 : 0.8}
            transparent
            opacity={isSelected ? 0.75 : isHovered ? 0.55 : 0.22}
            dashed
            dashSize={0.12}
            gapSize={0.08}
          />
          <mesh position={[trueX - displayX, trueAnchorY, trueZ - displayZ]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.04, 0.09, 20]} />
            <meshBasicMaterial
              color={isSelected ? "#E8A75C" : "#6FB8D9"}
              transparent
              opacity={isSelected ? 0.9 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Subtle summit pin (always visible) + active beacon when selected */}
      <group position={[summitPos.x, summitPos.y, summitPos.z]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.28, 6]} />
          <meshBasicMaterial
            color={isSelected ? "#E8A75C" : isHovered ? "#D97A6C" : "#6FB8D9"}
            transparent
            opacity={isSelected ? 0.95 : isHovered ? 0.8 : 0.45}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <sphereGeometry args={[isSelected ? 0.055 : 0.035, 12, 12]} />
          <meshBasicMaterial color={isSelected ? "#E8A75C" : isHovered ? "#D97A6C" : "#F4F7FA"} />
        </mesh>

        {isSelected && (
          <>
            <mesh ref={beaconRef} position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.004, 0.045, 2.7, 10, 1, true]} />
              <meshBasicMaterial
                color="#E8A75C"
                transparent
                opacity={0.55}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <ringGeometry args={[0.12, 0.22, 32]} />
              <meshBasicMaterial
                color="#E8A75C"
                transparent
                opacity={0.8}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </>
        )}
      </group>

      {/* Clean Floating Summit Tag */}
      {(!hasSelectedPeak || isSelected || isHovered) && (
        <Html
          position={[summitPos.x, summitPos.y + (isSelected ? 0.52 : 0.4), summitPos.z]}
          center
          distanceFactor={isSelected ? 11 : 17}
          zIndexRange={[10, 0]}
          className="pointer-events-none select-none"
        >
          <div
            className={cn(
              "rounded border font-sans tracking-widest uppercase whitespace-nowrap transition-all duration-300 shadow-lg flex flex-col items-center",
              isSelected
                ? "px-3 py-1.5 bg-night-sky/90 backdrop-blur-md text-alpenglow-amber border-alpenglow-amber/70 text-[10px] font-semibold scale-105"
                : isHovered
                  ? "px-2.5 py-1 bg-night-surface/95 backdrop-blur-md text-alpenglow-rose border-alpenglow-rose/50 text-[9px] font-medium scale-105"
                  : "px-2 py-0.5 bg-[#0B0F1A]/90 text-ice/75 border-white/10 text-[8px]"
            )}
          >
            <div className="flex items-center space-x-1.5">
              <span className={cn("font-mono text-[7px]", isSelected ? "text-alpenglow-amber" : "text-glacier-bright/70")}>
                #{peak.rank}
              </span>
              <span>{peak.name.replace("Mount ", "")}</span>
              <span className="text-ice/50">·</span>
              <span>{peak.heightMeters}m</span>
            </div>
            {(isSelected || isHovered) && (
              <div className="flex items-center space-x-1.5 text-[7px] text-ice/65 border-t border-white/10 pt-0.5 mt-0.5 w-full justify-center font-light">
                <span>{weather.tempC}°C</span>
                <span>•</span>
                <span>{weather.condition}</span>
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
