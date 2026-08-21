"use client";

import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Peak, peaks } from "@/data/peaks";
import PeakMesh from "./PeakMesh";
import { RefreshCw } from "lucide-react";

// Geographic boundary values in the Karakoram & Himalaya ranges
const minLng = 74.58;
const maxLng = 88.14;
const minLat = 27.70;
const maxLat = 35.88;

// Re-export spatial coordinates normalization helper
export const getSpatialCoords = (lat: number, lng: number) => {
  const x = ((lng - minLng) / (maxLng - minLng)) * 26 - 13; // Map to range [-13, 13]
  const z = -(((lat - minLat) / (maxLat - minLat)) * 14 - 7); // Map to range [-7, 7]
  return [x, z];
};

// 3D Snow Dust Particle Layer
function SnowParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      // Rotate the coordinate space slowly
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.008;
      // Drift particles downward
      pointsRef.current.position.y = -(state.clock.getElapsedTime() * 0.04) % 6;
    }
  });

  const positions = useMemo(() => {
    const coords = new Float32Array(450); // 150 particles
    for (let i = 0; i < 150; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 36;      // X
      coords[i * 3 + 1] = Math.random() * 15;          // Y
      coords[i * 3 + 2] = (Math.random() - 0.5) * 26;  // Z
    }
    return coords;
  }, []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#F4F7FA"
        size={0.06}
        sizeAttenuation={true}
        transparent={true}
        opacity={0.45}
        depthWrite={false}
      />
    </points>
  );
}

interface OrbitControlsRef {
  target: THREE.Vector3;
  update: () => void;
}

// Camera Fly-To controller component
interface CameraControllerProps {
  selectedPeak: Peak | null;
  controlsRef: React.RefObject<any>;
}

function CameraController({ selectedPeak, controlsRef }: CameraControllerProps) {
  const { camera } = useThree();

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (selectedPeak) {
      const [x, z] = getSpatialCoords(selectedPeak.location.coordinates.lat, selectedPeak.location.coordinates.lng);
      
      const baseHeight = 2.0;
      const heightRatio = (selectedPeak.heightMeters - 7900) / 1000;
      const height = baseHeight + heightRatio * 2.5;
      const targetY = height / 2;

      // Peak target coordinates vector
      const targetVec = new THREE.Vector3(x, targetY, z);
      
      // Interpolate controls target to focus on peak tip
      controls.target.lerp(targetVec, 0.05);

      // Interpolate camera to angled offset position
      const offset = new THREE.Vector3(0, 3.5, 7.5);
      const desiredCamPos = targetVec.clone().add(offset);
      camera.position.lerp(desiredCamPos, 0.05);
    } else {
      // Return target to layout center
      const targetVec = new THREE.Vector3(0, 0, 0);
      controls.target.lerp(targetVec, 0.03);

      // Return camera to default perspective view
      const defaultCamPos = new THREE.Vector3(0, 10, 22);
      camera.position.lerp(defaultCamPos, 0.03);
    }

    controls.update();
  });

  return null;
}

interface PeakExplorerSceneProps {
  selectedPeak: Peak | null;
  onSelectPeak: (peak: Peak | null) => void;
}

export default function PeakExplorerScene({ selectedPeak, onSelectPeak }: PeakExplorerSceneProps) {
  const controlsRef = useRef<any>(null);
  const [isRotating, setIsRotating] = useState(true);

  // Turn off auto-rotation when user starts dragging
  const handleStartDrag = () => {
    setIsRotating(false);
  };

  const handleReset = () => {
    onSelectPeak(null);
    setIsRotating(true);
  };

  return (
    <div className="w-full h-full relative">
      
      {/* 3D Canvas rendering node */}
      <Canvas
        camera={{ position: [0, 10, 22], fov: 45 }}
        gl={{ antialias: true }}
        onPointerDown={(e) => {
          // Deselect peak if clicking on empty background space
          if (e.target === e.currentTarget) onSelectPeak(null);
        }}
      >
        {/* Atmospheric depth fog */}
        <fog attach="fog" args={["#0B0F1A", 15, 38]} />

        {/* Ambient base glow */}
        <ambientLight intensity={0.3} color="#151b2e" />

        {/* Hemisphere light for natural sky/ground reflection blend */}
        <hemisphereLight 
          args={["#6FB8D9", "#0B0F1A", 0.5]} 
          position={[0, 20, 0]} 
        />

        {/* Directional Sunset Warm light (Alpenglow golden highlight) */}
        <directionalLight 
          position={[12, 10, 8]} 
          intensity={1.8} 
          color="#E8A75C" 
        />

        {/* Directional Glacier Cool light (Shadow-side blue fill) */}
        <directionalLight 
          position={[-12, 4, -8]} 
          intensity={0.9} 
          color="#6FB8D9" 
        />

        {/* Stylized topographic mapping grid at sea level */}
        <gridHelper 
          args={[36, 36, "#2E6E8E", "#141c2c"]} 
          position={[0, -0.01, 0]}
          opacity={0.2}
          transparent={true}
        />

        {/* Concentric geospatial mapping rings (radar grid) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <ringGeometry args={[6, 6.04, 64]} />
          <meshBasicMaterial color="#2E6E8E" opacity={0.15} transparent={true} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <ringGeometry args={[12, 12.04, 64]} />
          <meshBasicMaterial color="#6FB8D9" opacity={0.1} transparent={true} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <ringGeometry args={[18, 18.04, 64]} />
          <meshBasicMaterial color="#2E6E8E" opacity={0.06} transparent={true} side={THREE.DoubleSide} />
        </mesh>

        {/* Dynamic camera lerp controller */}
        <CameraController selectedPeak={selectedPeak} controlsRef={controlsRef} />

        {/* Orbit Controls */}
        <OrbitControls
          ref={controlsRef}
          enableDamping={true}
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05} // Restrict looking under ground
          minPolarAngle={Math.PI / 4}        // Restrict looking straight down
          minDistance={8}
          maxDistance={35}
          autoRotate={isRotating && !selectedPeak}
          autoRotateSpeed={0.25}
          onStart={handleStartDrag}
        />

        {/* 14 peaks mapped in 3D */}
        {peaks.map((peak) => (
          <PeakMesh
            key={peak.id}
            peak={peak}
            isSelected={selectedPeak?.id === peak.id}
            hasSelectedPeak={!!selectedPeak}
            onSelect={onSelectPeak}
          />
        ))}

        {/* Atmospheric drifting snow */}
        <SnowParticles />
      </Canvas>

      {/* Floating Interactive Controls Layer */}
      <div className="absolute top-4 left-4 z-10 space-y-2 pointer-events-none max-w-[200px] sm:max-w-xs">
        <div className="bg-night-surface/90 border border-white/5 p-3 rounded-lg backdrop-blur-md space-y-0.5">
          <span className="text-[8px] sm:text-[9px] font-sans tracking-widest text-alpenglow-rose uppercase font-medium">3D EXPLORER</span>
          <h4 className="font-bebas text-sm sm:text-lg tracking-wider text-ice uppercase">Himalayan Ridge</h4>
          <p className="text-[10px] text-ice/40 leading-relaxed font-sans font-light hidden sm:block">
            Left click + drag to orbit. Right click + drag to pan. Scroll to zoom. Click any peak to inspect historical archives.
          </p>
        </div>
      </div>

      {/* Top right reset button */}
      {selectedPeak && (
        <button
          onClick={handleReset}
          className="absolute top-4 right-4 z-10 px-2.5 py-1.5 sm:px-4 sm:py-2 border border-white/10 hover:border-alpenglow-amber/50 bg-night-surface/90 hover:bg-night-surface text-[9px] sm:text-[10px] font-sans tracking-widest text-ice uppercase rounded backdrop-blur-md flex items-center space-x-1.5 sm:space-x-2 transition-all duration-300 pointer-events-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Camera</span>
        </button>
      )}

    </div>
  );
}
