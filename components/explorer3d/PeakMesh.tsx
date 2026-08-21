"use client";

import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Peak } from "@/data/peaks";
import { getSpatialCoords } from "./PeakExplorerScene";
import { cn } from "@/lib/utils";
import { getPeakWeather } from "@/lib/weather";

interface PeakMeshProps {
  peak: Peak;
  isSelected: boolean;
  hasSelectedPeak: boolean;
  onSelect: (peak: Peak) => void;
}

export default function PeakMesh({ peak, isSelected, hasSelectedPeak, onSelect }: PeakMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Get current weather conditions for the peak
  const weather = getPeakWeather(peak.id, peak.heightMeters);

  // Calculate coordinates based on normalization
  const [x, z] = getSpatialCoords(peak.location.coordinates.lat, peak.location.coordinates.lng);
  
  // Height and scale normalized: Shishapangma (8,027m) is ~2.8 units, Everest (8,848m) is ~4.5 units
  const baseHeight = 2.0;
  const heightRatio = (peak.heightMeters - 7900) / 1000; // 0.1 to 0.95
  const height = baseHeight + heightRatio * 2.5;
  const radius = height * 0.75; // slope factor
  const positionY = height / 2;

  // Custom displaced low-poly mountain geometry
  const mountainGeometry = useMemo(() => {
    // 24 radial segments and 24 height segments for detailed low-poly ridges
    const geom = new THREE.ConeGeometry(radius, height, 24, 24);
    const pos = geom.attributes.position;
    const vertex = new THREE.Vector3();
    const colors: number[] = [];

    for (let i = 0; i < pos.count; i++) {
      vertex.fromBufferAttribute(pos, i);

      // relativeY is 0 (base) to 1 (peak tip)
      const relativeY = (vertex.y + height / 2) / height;

      // Perturb the vertices to create natural mountain ruggedness
      if (relativeY > 0.02 && relativeY < 0.98) {
        const angle = Math.atan2(vertex.z, vertex.x);
        
        // Multi-frequency deterministic noise function using the peak's rank as a seed value
        const seedValue = peak.rank * 10;
        const noise =
          Math.sin(angle * 4 + relativeY * 6 + seedValue) * 0.12 +
          Math.cos(angle * 8 - relativeY * 12 + seedValue * 1.5) * 0.06 +
          Math.sin(angle * 16 + relativeY * 24 + seedValue * 2) * 0.03;

        // Envelope scales noise to 0 at the base and tip, and maximum in the middle
        const scaleEnvelope = Math.sin(relativeY * Math.PI);
        const perturbation = noise * scaleEnvelope * radius * 0.45;

        // Apply radial displacement
        const horizLength = Math.sqrt(vertex.x * vertex.x + vertex.z * vertex.z);
        if (horizLength > 0) {
          vertex.x += (vertex.x / horizLength) * perturbation;
          vertex.z += (vertex.z / horizLength) * perturbation;
        }

        // Add vertical ruggedness
        vertex.y += (Math.cos(angle * 6 + relativeY * 10 + seedValue) * 0.04) * scaleEnvelope;
      }

      pos.setXYZ(i, vertex.x, vertex.y, vertex.z);

      // --- Vertex Colors (Snowcaps & Slates) ---
      if (relativeY > 0.70) {
        // Snowcap: blend from bright ice blue to pure white
        const t = (relativeY - 0.70) / 0.30;
        const color = new THREE.Color().lerpColors(
          new THREE.Color("#BCE3F2"), // Glacier ice-blue
          new THREE.Color("#FFFFFF"), // Snow white
          t
        );
        colors.push(color.r, color.g, color.b);
      } else if (relativeY > 0.45) {
        // Glacier Ice / Rock transition: blend dark blue slate to ice blue
        const t = (relativeY - 0.45) / 0.25;
        const color = new THREE.Color().lerpColors(
          new THREE.Color("#192138"), // Deep slate rock
          new THREE.Color("#BCE3F2"), // Ice-blue
          t
        );
        colors.push(color.r, color.g, color.b);
      } else {
        // Slate Base Rock
        const color = new THREE.Color("#0F1424");
        colors.push(color.r, color.g, color.b);
      }
    }

    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, [radius, height, peak.rank]);

  // Slowly rotate the peak mesh slightly over time for subtle movement
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.1 + peak.rank) * 0.05;
    }

    // Selected Peak Animations (Pulsing ring and beacon ray)
    const elapsed = state.clock.getElapsedTime();
    if (isSelected && ringRef.current) {
      const ringScale = 1.0 + (elapsed * 1.5 % 1.5) * 1.2;
      const ringOpacity = Math.max(0, 1.0 - (elapsed * 1.5 % 1.5) / 1.5);
      ringRef.current.scale.set(ringScale, ringScale, 1);
      
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = ringOpacity * 0.8;
    }

    if (isSelected && beaconRef.current) {
      const beaconScaleX = 0.8 + Math.sin(elapsed * 4) * 0.2;
      beaconRef.current.scale.set(beaconScaleX, 1, beaconScaleX);
      beaconRef.current.rotation.y = elapsed * 0.5;

      const mat = beaconRef.current.material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = (0.5 + Math.sin(elapsed * 2) * 0.1) * 0.7;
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
      <mesh position={[0, positionY, 0]} geometry={mountainGeometry}>
        <meshStandardMaterial
          vertexColors={true}
          roughness={0.8}
          metalness={0.2}
          flatShading={true}
        />
      </mesh>

      {/* 2. Glowing Wireframe Overlay */}
      <mesh position={[0, positionY, 0]} geometry={mountainGeometry}>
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
          opacity={isSelected ? 0.75 : isHovered ? 0.45 : 0.08}
        />
      </mesh>

      {/* 3. Selected Peak Interactive Beacon */}
      {isSelected && (
        <group position={[0, height, 0]}>
          {/* Animated vertical beacon ray */}
          <mesh ref={beaconRef} position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.005, 0.08, 5, 8, 1, true]} />
            <meshBasicMaterial
              color="#E8A75C"
              transparent={true}
              opacity={0.6}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Animated pulsing target ring */}
          <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[0.08, 0.25, 32]} />
            <meshBasicMaterial
              color="#E8A75C"
              transparent={true}
              opacity={0.8}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Small core glowing sphere at tip */}
          <mesh>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshBasicMaterial color="#E8A75C" blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      )}

      {/* 4. Floating Label using Drei HTML */}
      {(!hasSelectedPeak || isSelected) && (
        <Html
          position={[0, height + 0.5, 0]}
          center
          distanceFactor={18}
          zIndexRange={[10, 0]}
          className="pointer-events-none select-none transition-all duration-300"
        >
          <div 
            className={cn(
              "px-2.5 py-1.5 rounded border font-sans tracking-widest text-[9px] uppercase whitespace-nowrap transition-all duration-500 shadow-xl flex flex-col items-center space-y-0.5",
              isSelected
                ? "bg-alpenglow-amber text-night-sky border-alpenglow-amber font-bold scale-110"
                : isHovered
                  ? "bg-[#111827]/95 text-alpenglow-rose border-alpenglow-rose/50 scale-105"
                  : "bg-[#0B0F1A]/85 text-ice/40 border-white/5"
            )}
          >
            <div>{peak.name.split(" ")[0]} · {peak.heightMeters}m</div>
            <div className="flex items-center space-x-1 text-[7px] text-ice/60 border-t border-white/5 pt-0.5 w-full justify-center opacity-85 font-light">
              <span>{weather.tempC}°C</span>
              <span>•</span>
              <span>{weather.condition}</span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
