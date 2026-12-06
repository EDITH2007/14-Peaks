"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RegionDem } from "@/lib/dem";
import {
  TERRAIN_VERTEX_SHADER,
  TERRAIN_FRAGMENT_SHADER,
  ExplorerRenderMode,
  RENDER_MODE_INDEX,
} from "./terrainShaders";

export const SLAB_WIDTH = 32;
export const SLAB_DEPTH = 24;
const PLINTH_BASE_Y = -0.75;

export function latLngToSlabXZ(
  lat: number,
  lng: number,
  region: Pick<RegionDem, "minLat" | "maxLat" | "minLng" | "maxLng">
): [number, number] {
  const u = (lng - region.minLng) / (region.maxLng - region.minLng);
  const v = (region.maxLat - lat) / (region.maxLat - region.minLat);
  const x = (u - 0.5) * SLAB_WIDTH;
  const z = (v - 0.5) * SLAB_DEPTH;
  return [x, z];
}

export function regionElevToY(elevMeters: number): number {
  return Math.max(0.03, (Math.max(0, elevMeters) / 8848) * 2.05);
}

export function sampleRegionWorldY(region: RegionDem, x: number, z: number): { y: number; elev: number } {
  const u = Math.max(0, Math.min(1, x / SLAB_WIDTH + 0.5));
  const v = Math.max(0, Math.min(1, z / SLAB_DEPTH + 0.5));

  const fc = u * (region.cols - 1);
  const fr = v * (region.rows - 1);
  const c0 = Math.floor(fc);
  const r0 = Math.floor(fr);
  const c1 = Math.min(region.cols - 1, c0 + 1);
  const r1 = Math.min(region.rows - 1, r0 + 1);
  const tc = fc - c0;
  const tr = fr - r0;

  const e00 = region.elevations[r0 * region.cols + c0];
  const e10 = region.elevations[r0 * region.cols + c1];
  const e01 = region.elevations[r1 * region.cols + c0];
  const e11 = region.elevations[r1 * region.cols + c1];

  const elev = (e00 * (1 - tc) + e10 * tc) * (1 - tr) + (e01 * (1 - tc) + e11 * tc) * tr;
  return { y: regionElevToY(elev), elev };
}

interface RegionalTerrainMeshProps {
  region: RegionDem;
  renderMode: ExplorerRenderMode;
  sunDir: THREE.Vector3;
  hasFocusedPeak: boolean;
}

export default function RegionalTerrainMesh({
  region,
  renderMode,
  sunDir,
  hasFocusedPeak,
}: RegionalTerrainMeshProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const { topGeometry, plinthGeometry } = useMemo(() => {
    const { cols, rows, elevations } = region;
    const geom = new THREE.PlaneGeometry(SLAB_WIDTH, SLAB_DEPTH, cols - 1, rows - 1);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const elevAttr = new Float32Array(pos.count);
    const edgeAttr = new Float32Array(pos.count);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const elev = elevations[idx];
        const y = regionElevToY(elev);
        pos.setY(idx, y);
        elevAttr[idx] = elev;
        edgeAttr[idx] = 1.0;
      }
    }

    geom.setAttribute("aElevation", new THREE.BufferAttribute(elevAttr, 1));
    geom.setAttribute("aEdgeFade", new THREE.BufferAttribute(edgeAttr, 1));
    geom.computeVertexNormals();

    // Build sleek geological cutaway plinth walls along the 4 perimeter edges
    const plinthPositions: number[] = [];
    const plinthColors: number[] = [];

    const topCol = new THREE.Color("#1a273d");
    const botCol = new THREE.Color("#070b14");

    const addWallSegment = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
      // Two triangles for quad (x1,y1,z1)-(x2,y2,z2)-(x2,base,z2)-(x1,base,z1)
      plinthPositions.push(
        x1, y1, z1, x1, PLINTH_BASE_Y, z1, x2, y2, z2,
        x2, y2, z2, x1, PLINTH_BASE_Y, z1, x2, PLINTH_BASE_Y, z2
      );
      plinthColors.push(
        topCol.r, topCol.g, topCol.b,
        botCol.r, botCol.g, botCol.b,
        topCol.r, topCol.g, topCol.b,
        topCol.r, topCol.g, topCol.b,
        botCol.r, botCol.g, botCol.b,
        botCol.r, botCol.g, botCol.b
      );
    };

    // North edge (r = 0, left->right) & South edge (r = rows-1)
    for (let c = 0; c < cols - 1; c++) {
      const nA = c;
      const nB = c + 1;
      addWallSegment(pos.getX(nB), pos.getY(nB), pos.getZ(nB), pos.getX(nA), pos.getY(nA), pos.getZ(nA));

      const sA = (rows - 1) * cols + c;
      const sB = sA + 1;
      addWallSegment(pos.getX(sA), pos.getY(sA), pos.getZ(sA), pos.getX(sB), pos.getY(sB), pos.getZ(sB));
    }

    // West edge (c = 0) & East edge (c = cols-1)
    for (let r = 0; r < rows - 1; r++) {
      const wA = r * cols;
      const wB = (r + 1) * cols;
      addWallSegment(pos.getX(wA), pos.getY(wA), pos.getZ(wA), pos.getX(wB), pos.getY(wB), pos.getZ(wB));

      const eA = r * cols + (cols - 1);
      const eB = (r + 1) * cols + (cols - 1);
      addWallSegment(pos.getX(eB), pos.getY(eB), pos.getZ(eB), pos.getX(eA), pos.getY(eA), pos.getZ(eA));
    }

    const plinth = new THREE.BufferGeometry();
    plinth.setAttribute("position", new THREE.Float32BufferAttribute(plinthPositions, 3));
    plinth.setAttribute("color", new THREE.Float32BufferAttribute(plinthColors, 3));
    plinth.computeVertexNormals();

    return { topGeometry: geom, plinthGeometry: plinth };
  }, [region]);

  useEffect(() => {
    return () => {
      topGeometry.dispose();
      plinthGeometry.dispose();
    };
  }, [topGeometry, plinthGeometry]);

  const uniforms = useMemo(
    () => ({
      uSunDir: { value: sunDir.clone() },
      uTime: { value: 0 },
      uRenderMode: { value: RENDER_MODE_INDEX[renderMode] },
      uSelected: { value: 0 },
      uHovered: { value: 0 },
      uDimmed: { value: 0 },
      uIsMassif: { value: 0 },
      uGridScale: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    matRef.current.uniforms.uSunDir.value.copy(sunDir);
    matRef.current.uniforms.uRenderMode.value = RENDER_MODE_INDEX[renderMode];
    matRef.current.uniforms.uDimmed.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uDimmed.value,
      hasFocusedPeak ? 0.45 : 0.0,
      0.08
    );
  });

  return (
    <group>
      {/* Continuous NASA/SRTM Himalayan & Karakoram Relief Map */}
      <mesh geometry={topGeometry} receiveShadow>
        <shaderMaterial
          ref={matRef}
          vertexShader={TERRAIN_VERTEX_SHADER}
          fragmentShader={TERRAIN_FRAGMENT_SHADER}
          uniforms={uniforms}
        />
      </mesh>

      {/* Geological Cutaway Plinth Border */}
      <mesh geometry={plinthGeometry}>
        <meshStandardMaterial
          vertexColors
          roughness={0.85}
          metalness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle Bottom Slab Frame */}
      <mesh position={[0, PLINTH_BASE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SLAB_WIDTH + 0.12, SLAB_DEPTH + 0.12]} />
        <meshBasicMaterial color="#060911" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
