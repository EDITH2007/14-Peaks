"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Peak } from "@/data/peaks";
import { getSpatialCoords } from "./PeakExplorerScene";
import { cn } from "@/lib/utils";

interface PeakMeshProps {
  peak: Peak;
  isSelected: boolean;
  onSelect: (peak: Peak) => void;
}

export default function PeakMesh({ peak, isSelected, onSelect }: PeakMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Calculate coordinates based on normalization
  const [x, z] = getSpatialCoords(peak.location.coordinates.lat, peak.location.coordinates.lng);
  
  // Height and scale normalized: Shishapangma (8,027m) is ~2.8 units, Everest (8,848m) is ~4.5 units
  const baseHeight = 2.0;
  const heightRatio = (peak.heightMeters - 7900) / 1000; // 0.1 to 0.95
  const height = baseHeight + heightRatio * 2.5;
  const radius = height * 0.75; // slope factor
  
  // Custom number of faces based on peak difficulty
  // e.g. K2 (difficulty 5) is a sharp 4-sided pyramid, Cho Oyu (difficulty 1) is a 6-sided smoother cone
  const radialSegments = 7 - peak.difficulty; // 2 (too low, so use min 3) to 6. Let's make it 3 to 6 segments
  const segments = Math.max(3, radialSegments);

  // Position is [x, height/2, z] because ConeGeometry is centered at origin
  const positionY = height / 2;

  // Slowly rotate the peak mesh slightly over time for subtle movement
  useFrame((state) => {
    if (groupRef.current) {
      // Very slow drift rotation to simulate wind/fog light updates
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.1 + peak.rank) * 0.05;
    }
  });

  return (
    <group 
      ref={groupRef} 
      position={[x, 0, z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(peak);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setIsHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setIsHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      {/* 1. Solid Core Mountain Mesh */}
      <mesh position={[0, positionY, 0]}>
        <coneGeometry args={[radius, height, segments]} />
        <meshStandardMaterial
          color="#0F1424" // Dark glacier base
          roughness={0.3}
          metalness={0.7}
          flatShading={true}
        />
      </mesh>

      {/* 2. Glowing Wireframe Overlay */}
      <mesh position={[0, positionY, 0]}>
        <coneGeometry args={[radius + 0.02, height + 0.02, segments]} />
        <meshBasicMaterial
          color={
            isSelected 
              ? "#E8A75C" // Amber core
              : isHovered 
                ? "#D97A6C" // Rose edge
                : "#2E6E8E" // glacier deep
          }
          wireframe={true}
          transparent={true}
          opacity={isSelected ? 0.9 : isHovered ? 0.7 : 0.18}
        />
      </mesh>

      {/* 3. Floating Label using Drei HTML */}
      <Html
        position={[0, height + 0.5, 0]}
        center
        distanceFactor={18}
        className="pointer-events-none select-none transition-all duration-300"
      >
        <div 
          className={cn(
            "px-2.5 py-1.5 rounded border font-sans tracking-widest text-[9px] uppercase whitespace-nowrap transition-all duration-500 shadow-xl",
            isSelected
              ? "bg-alpenglow-amber text-night-sky border-alpenglow-amber font-bold scale-110"
              : isHovered
                ? "bg-[#111827]/95 text-alpenglow-rose border-alpenglow-rose/50 scale-105"
                : "bg-[#0B0F1A]/85 text-ice/40 border-white/5"
          )}
        >
          {peak.name.split(" ")[0]} · {peak.heightMeters}m
        </div>
      </Html>
    </group>
  );
}
