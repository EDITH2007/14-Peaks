"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";

const TERRAIN_WIDTH = 250;
const TERRAIN_DEPTH = 190;
const TERRAIN_Z_OFFSET = -45;

function fract(x: number): number {
  return x - Math.floor(x);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash12Cpu(px: number, py: number): number {
  let p3x = fract(px * 0.1031);
  let p3y = fract(py * 0.1031);
  let p3z = fract(px * 0.1031);
  const d = p3x * (p3y + 33.33) + p3y * (p3z + 33.33) + p3z * (p3x + 33.33);
  p3x += d;
  p3y += d;
  p3z += d;
  return fract((p3x + p3y) * p3z);
}

function vnoiseCpu(px: number, py: number): number {
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0);
  const uy = fy * fy * fy * (fy * (fy * 6.0 - 15.0) + 10.0);
  const a = hash12Cpu(ix, iy);
  const b = hash12Cpu(ix + 1, iy);
  const c = hash12Cpu(ix, iy + 1);
  const d = hash12Cpu(ix + 1, iy + 1);
  return mix(mix(a, b, ux), mix(c, d, ux), uy);
}

function ridgedFbmCpu(px: number, py: number, octaves: number): number {
  let sum = 0.0;
  let amp = 0.54;
  let prev = 1.0;
  let x = px;
  let y = py;
  for (let i = 0; i < octaves; i++) {
    const n = vnoiseCpu(x, y);
    let r = 1.0 - Math.abs(n * 2.0 - 1.0);
    r = r * r;
    sum += r * amp * (0.45 + 0.55 * prev);
    prev = r;
    const nx = 0.8 * x + 0.6 * y;
    const ny = -0.6 * x + 0.8 * y;
    x = nx * 2.08 + 13.7;
    y = ny * 2.08 + 29.3;
    amp *= 0.49;
  }
  return sum;
}

function evalTerrainCpu(wx: number, wz: number, octaves: number): number {
  const warpX = (vnoiseCpu(wx * 0.018 + 4.2, wz * 0.018 + 1.7) - 0.5) * 16.0;
  const warpZ = (vnoiseCpu(wx * 0.018 + 9.1, wz * 0.018 + 6.3) - 0.5) * 16.0;

  const ridges = ridgedFbmCpu((wx + warpX) * 0.022, (wz + warpZ) * 0.022, octaves);
  let h = Math.pow(Math.max(ridges, 0.0), 1.38) * 26.0;

  // 1. Hero 8,000m pyramidal massif on center-right
  const dHeroX = (wx - 16.0) / 26.0;
  const dHeroZ = (wz + 48.0) / 22.0;
  const heroMask = Math.exp(-(dHeroX * dHeroX + dHeroZ * dHeroZ) * 1.15);
  const heroSpine = 1.0 - Math.abs(vnoiseCpu(wx * 0.052 + 2.1, wz * 0.052 + 5.4) * 2.0 - 1.0);
  h += heroMask * (14.5 + 8.5 * Math.pow(heroSpine, 1.5));

  // 2. Twin Karakoram spire further right
  const dTwinX = (wx - 52.0) / 24.0;
  const dTwinZ = (wz + 60.0) / 22.0;
  h += Math.exp(-(dTwinX * dTwinX + dTwinZ * dTwinZ)) * 16.5;

  // 3. Secondary flanking summit on mid-left background
  const dLeftX = (wx + 30.0) / 28.0;
  const dLeftZ = (wz + 64.0) / 22.0;
  h += Math.exp(-(dLeftX * dLeftX + dLeftZ * dLeftZ)) * 13.0;

  // 4. Sweeping far Himalayan horizon wall
  const backWall = 1.0 - smoothstep(-98.0, -52.0, wz);
  const wallWave = 0.72 + 0.28 * Math.sin(wx * 0.045 + 1.1);
  h += backWall * (12.0 * wallWave + ridges * 9.0);

  // 5. Open glacial valley below the foreground camera
  const valley = 1.0 - smoothstep(-28.0, 8.0, wz);
  const sideButtress = smoothstep(14.0, 58.0, Math.abs(wx - 4.0));
  h *= mix(0.26 + 0.55 * sideButtress, 1.0, valley);

  return h - 2.0;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz - cameraPosition);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec3 vWorldDir;
  uniform vec3 uSunDir;
  uniform float uTime;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float elev = clamp(dir.y, -0.2, 1.0);

    // Base twilight sky gradient matching Summit Atlas palette
    vec3 zenithCol  = vec3(0.028, 0.043, 0.078); // Deep space night sky
    vec3 midSkyCol  = vec3(0.055, 0.095, 0.165); // High altitude cobalt
    vec3 lowerSky   = vec3(0.115, 0.165, 0.255); // Arctic twilight
    vec3 horizonCol = vec3(0.195, 0.165, 0.225); // Distant atmospheric dusk

    vec3 col = mix(horizonCol, lowerSky, smoothstep(-0.02, 0.14, elev));
    col = mix(col, midSkyCol, smoothstep(0.10, 0.36, elev));
    col = mix(col, zenithCol, smoothstep(0.32, 0.85, elev));

    // Sun & alpenglow atmospheric scattering
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float horizonBand = exp(-max(elev, 0.0) * 6.5);
    float wideGlow = pow(sunDot, 3.0) * horizonBand;
    float tightGlow = pow(sunDot, 18.0) * exp(-max(elev, 0.0) * 3.0);
    float sunCore = pow(sunDot, 220.0);

    vec3 roseGlow  = vec3(0.851, 0.478, 0.424); // #D97A6C alpenglow rose
    vec3 amberGlow = vec3(0.910, 0.655, 0.361); // #E8A75C alpenglow amber
    vec3 sunWhite  = vec3(1.000, 0.890, 0.740);

    col += roseGlow * wideGlow * 0.55;
    col += amberGlow * tightGlow * 0.65;
    col += sunWhite * sunCore * 0.85;

    // Subtle high-altitude cirrus wisps catching twilight alpenglow
    if (dir.y > 0.02) {
      vec2 skyUv = dir.xz / (dir.y + 0.18);
      float cloud = fbm2(skyUv * 1.35 + vec2(uTime * 0.008, -uTime * 0.004));
      float wisps = smoothstep(0.50, 0.82, cloud) * smoothstep(0.02, 0.18, dir.y) * (1.0 - smoothstep(0.15, 0.75, dir.y));
      vec3 cloudCol = mix(vec3(0.18, 0.24, 0.36), mix(roseGlow, amberGlow, pow(sunDot, 2.0)), 0.35 + 0.65 * pow(sunDot, 1.5));
      col = mix(col, cloudCol, wisps * 0.26);
    }

    // Crisp high-altitude starfield in upper twilight sky
    if (dir.y > 0.08) {
      vec2 starUv = dir.xz / (dir.y + 0.35) * 95.0;
      vec2 cell = floor(starUv);
      vec2 f = fract(starUv) - 0.5;
      float rnd = hash12(cell);
      if (rnd > 0.968) {
        vec2 offset = vec2(hash12(cell + 7.1), hash12(cell + 19.3)) - 0.5;
        float d = length(f - offset * 0.65);
        float star = 1.0 - smoothstep(0.01, 0.16, d);
        float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + rnd * 3.0) + rnd * 60.0);
        float visibility = smoothstep(0.08, 0.42, dir.y) * (1.0 - tightGlow * 0.85);
        vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.90, 0.78), hash12(cell + 3.7));
        col += starTint * star * twinkle * visibility * 0.85;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Shared GLSL noise & heightmap sampling used by terrain and volumetric valley mist
const TERRAIN_NOISE_GLSL = /* glsl */ `
  uniform sampler2D uHeightMap;
  uniform float uHeightMin;
  uniform float uHeightRange;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float ridgedMicro(vec2 p) {
    float sum = 0.0;
    float amp = 0.54;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      float n = vnoise(p);
      float r = 1.0 - abs(n * 2.0 - 1.0);
      sum += (r * r) * amp;
      p = rot * p * 2.12 + vec2(13.7, 29.3);
      amp *= 0.49;
    }
    return sum;
  }

  // O(1) hardware-filtered heightmap lookup replacing expensive per-pixel FBM raymarching
  float sampleTerrainHeight(vec2 worldXZ) {
    vec2 uv = vec2(
      clamp((worldXZ.x / 250.0) + 0.5, 0.002, 0.998),
      clamp(((worldXZ.y + 45.0) / 190.0) + 0.5, 0.002, 0.998)
    );
    return uHeightMin + texture2D(uHeightMap, uv).r * uHeightRange;
  }
`;

const TERRAIN_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec3 vWorldPos;
  varying vec3 vNormal;

  uniform vec3 uSunDir;
  uniform float uTime;

  ${TERRAIN_NOISE_GLSL}

  // Fast 3-step heightmap shadow raymarch across neighboring ridges
  float calcTerrainShadow(vec3 pos, vec3 sunDir, float distToCam) {
    float shadow = 1.0;
    float t = 2.8;
    for (int i = 0; i < 3; i++) {
      vec3 samplePos = pos + sunDir * t;
      float terrainY = sampleTerrainHeight(samplePos.xz);
      float diff = (samplePos.y + 0.35) - terrainY;
      shadow = min(shadow, smoothstep(-1.2, 2.8, diff));
      t *= 2.4;
    }
    return mix(shadow, 1.0, smoothstep(95.0, 170.0, distToCam));
  }

  void main() {
    vec3 toCam = cameraPosition - vWorldPos;
    float dist = length(toCam);
    vec3 V = toCam / max(dist, 0.0001);

    // Smooth CPU-computed 6-octave macro normal + crisp close-up crag perturbation
    vec3 baseN = normalize(vNormal);
    vec2 p = vWorldPos.xz;
    vec3 N = baseN;
    if (dist < 105.0) {
      float eps = mix(0.18, 0.65, clamp(dist / 105.0, 0.0, 1.0));
      vec2 mp = p * 0.14;
      float dC = ridgedMicro(mp);
      float dX = ridgedMicro(mp + vec2(eps * 0.14, 0.0));
      float dZ = ridgedMicro(mp + vec2(0.0, eps * 0.14));
      float strength = (1.0 - smoothstep(25.0, 105.0, dist)) * 0.36;
      N = normalize(baseN + vec3(dC - dX, 0.0, dC - dZ) * (strength / eps));
    }

    vec3 L = normalize(uSunDir);
    float NdotL = max(dot(N, L), 0.0);
    float shadow = calcTerrainShadow(vWorldPos, L, dist);

    // Fine surface texture variation (rock strata & wind-scoured snow)
    float detailNoise = vnoise(p * 0.35);
    float microNoise = vnoise(p * 1.45);
    float strata = sin(vWorldPos.y * 2.2 + detailNoise * 5.0) * 0.5 + 0.5;

    // Slope & altitude determine granite rock vs glacier ice vs alpine snow
    float flatness = clamp(N.y, 0.0, 1.0);
    float snowAltitude = 9.2 + detailNoise * 3.8 - flatness * 3.2;
    float altMask = smoothstep(snowAltitude - 2.5, snowAltitude + 3.2, vWorldPos.y);
    float slopeMask = smoothstep(0.42, 0.72, flatness + (detailNoise - 0.5) * 0.16);
    float snowFactor = clamp(altMask * slopeMask + smoothstep(23.0, 31.0, vWorldPos.y) * 0.42, 0.0, 1.0);

    // exposed Himalayan granite & slate
    vec3 darkGranite = vec3(0.055, 0.075, 0.110);
    vec3 slateRidge  = vec3(0.130, 0.165, 0.220);
    vec3 rockAlbedo  = mix(darkGranite, slateRidge, strata * 0.65 + microNoise * 0.35);

    // Glacial blue ice & crisp alpine snow
    vec3 glacierIce = vec3(0.435, 0.722, 0.851); // #6FB8D9 glacier bright
    vec3 deepIce    = vec3(0.180, 0.431, 0.557); // #2E6E8E glacier deep
    vec3 snowWhite  = vec3(0.925, 0.945, 0.970); // #F4F7FA ice
    float icePatch  = smoothstep(0.35, 0.65, slopeMask) * (1.0 - smoothstep(0.65, 0.85, slopeMask));
    vec3 snowAlbedo = mix(snowWhite, mix(deepIce, glacierIce, detailNoise), icePatch * 0.55);

    vec3 albedo = mix(rockAlbedo, snowAlbedo, snowFactor);

    // Lighting: warm golden-rose alpenglow direct sun + deep cobalt skylight fill
    float elevNorm = smoothstep(8.0, 34.0, vWorldPos.y);
    vec3 alpenglowRose  = vec3(0.851, 0.478, 0.424);
    vec3 alpenglowAmber = vec3(0.960, 0.720, 0.460);
    vec3 sunLightColor  = mix(alpenglowRose, alpenglowAmber, 0.35 + 0.65 * elevNorm);

    // Warm sunlit faces + subtle rim shimmer on high snow crests
    vec3 directLight = sunLightColor * NdotL * shadow * (1.25 + 0.45 * elevNorm);

    // Glacial sky hemisphere fill (keeps shadowed snow richly blue, not muddy grey)
    float skyFill = 0.5 + 0.5 * N.y;
    vec3 shadowBlue = mix(vec3(0.045, 0.075, 0.145), vec3(0.145, 0.255, 0.405), skyFill);
    // Subtle bounce light from sunlit ridges into adjacent shadows
    vec3 warmBounce = alpenglowRose * 0.08 * (1.0 - skyFill) * elevNorm;

    // Specular ice sheen on sunlit upper ridges
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), mix(18.0, 48.0, snowFactor)) * snowFactor * shadow;
    vec3 specCol = alpenglowAmber * spec * 0.38;

    vec3 color = albedo * (directLight + shadowBlue + warmBounce) + specCol;

    // Subtle rim glow along razor-sharp sunlit silhouettes
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    float sunRim = max(dot(V, -L), 0.0);
    color += mix(alpenglowRose, alpenglowAmber, elevNorm) * fresnel * (0.12 + 0.28 * pow(sunRim, 2.0)) * elevNorm;

    // Valley floor mist pooling in deep gorges
    float valleyFog = exp(-max(vWorldPos.y - 1.5, 0.0) * 0.15);
    vec3 valleyMistCol = mix(vec3(0.065, 0.105, 0.175), vec3(0.165, 0.235, 0.340), 0.4 + 0.3 * NdotL);
    color = mix(color, valleyMistCol, clamp(valleyFog * 0.72, 0.0, 0.85));

    // Aerial perspective matching sky dome horizon seamlessly
    float distFog = 1.0 - exp(-pow(dist * 0.0078, 1.55));
    float sunAlign = pow(max(dot(-V, L), 0.0), 3.0);
    vec3 horizonFog = mix(vec3(0.095, 0.125, 0.195), mix(alpenglowRose, alpenglowAmber, 0.45) * 0.52, sunAlign * 0.75);
    color = mix(color, horizonFog, clamp(distFog, 0.0, 0.96));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uLayerOffset;
  uniform float uOpacity;
  uniform vec3 uSunDir;

  ${TERRAIN_NOISE_GLSL}

  float cloudFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.82, 0.57, -0.57, 0.82);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Wind-driven drift across the Himalayan valleys
    vec2 wind = vec2(uTime * (0.65 + uLayerOffset * 0.25), uTime * 0.18);
    vec2 uv = (vWorldPos.xz + wind) * (0.028 + uLayerOffset * 0.008);

    // Gently curl cloud shapes
    float n1 = cloudFbm(uv + vec2(uLayerOffset * 11.3, uLayerOffset * 5.7));
    float n2 = cloudFbm(uv * 1.9 - wind * 0.03 + vec2(n1 * 1.4));
    float density = smoothstep(0.42, 0.78, n1 * 0.65 + n2 * 0.42);

    if (density < 0.01) discard;

    // Sample pre-baked heightmap so clouds wrap smoothly around rock slopes
    float terrainY = sampleTerrainHeight(vWorldPos.xz);
    float clearance = vWorldPos.y - terrainY;
    float mountainMask = smoothstep(-0.8, 3.8, clearance);

    // Subtle mist collar hugging mountain flanks
    float ridgeHug = (1.0 - smoothstep(1.0, 7.0, clearance)) * smoothstep(-1.0, 1.2, clearance);
    density = clamp(density * (0.85 + 0.45 * ridgeHug), 0.0, 1.0) * mountainMask;

    // Fade outer edges of cloud plane & near camera
    vec2 edgeDist = abs(vUv - 0.5) * 2.0;
    float edgeFade = 1.0 - smoothstep(0.55, 1.0, max(edgeDist.x, edgeDist.y));
    float camDist = length(cameraPosition - vWorldPos);
    float camFade = smoothstep(10.0, 28.0, camDist) * (1.0 - smoothstep(95.0, 185.0, camDist));

    float alpha = density * edgeFade * camFade * uOpacity;
    if (alpha < 0.005) discard;

    // Lit cloud top with alpenglow rose/amber vs cool deep slate belly
    vec3 dirToFrag = normalize(vWorldPos - cameraPosition);
    float sunScatter = pow(max(dot(dirToFrag, normalize(uSunDir)), 0.0), 2.5);
    vec3 coolMist = vec3(0.115, 0.175, 0.275);
    vec3 warmMist = mix(vec3(0.851, 0.478, 0.424), vec3(0.910, 0.655, 0.361), sunScatter);
    vec3 cloudColor = mix(coolMist, warmMist * 0.72, 0.18 + 0.55 * sunScatter + 0.22 * n2);

    gl_FragColor = vec4(cloudColor, alpha);
  }
`;

const SPINDRIFT_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    // Jet stream wind blowing across high summits (+X, slight -Z)
    float cycle = mod(pos.x + uTime * (1.8 + aScale * 1.1) + 75.0, 150.0) - 75.0;
    pos.x = cycle;
    pos.y += sin(uTime * 0.7 + aPhase) * 0.65;
    pos.z += cos(uTime * 0.5 + aPhase) * 0.8;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((135.0 * aScale) / max(-mvPos.z, 1.0), 1.5, 9.0);

    // Fade gently at wrap boundaries
    float wrapFade = 1.0 - smoothstep(52.0, 75.0, abs(cycle));
    vAlpha = wrapFade * (0.28 + 0.35 * sin(uTime * 1.2 + aPhase));
  }
`;

const SPINDRIFT_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = 1.0 - smoothstep(0.05, 0.5, d);
    vec3 col = mix(vec3(0.82, 0.90, 0.98), vec3(0.95, 0.76, 0.64), 0.35);
    gl_FragColor = vec4(col, soft * max(vAlpha, 0.0) * 0.55);
  }
`;

export default function HeroMountains() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const getSize = () => ({
      width: container.clientWidth || window.innerWidth,
      height: container.clientHeight || window.innerHeight,
    });

    const initial = getSize();
    const isMobile = initial.width < 768 || window.matchMedia("(pointer: coarse)").matches;
    const maxDpr = isMobile ? 1.25 : 1.5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        powerPreference: "high-performance",
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionScale = prefersReducedMotion ? 0.15 : 1.0;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(initial.width, initial.height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();

    const getFovForAspect = (aspect: number) => (aspect < 0.85 ? 58 : 46);
    const camera = new THREE.PerspectiveCamera(
      getFovForAspect(initial.width / initial.height),
      initial.width / initial.height,
      0.5,
      600
    );

    const sunDir = new THREE.Vector3(0.68, 0.19, -0.71).normalize();

    // Pre-bake 192x144 terrain heightmap texture once so fragment shadows & clouds run in O(1)
    const hmW = 192;
    const hmH = 144;
    const hmRaw = new Float32Array(hmW * hmH);
    let hMin = Infinity;
    let hMax = -Infinity;
    for (let r = 0; r < hmH; r++) {
      const wz = TERRAIN_Z_OFFSET + ((r / (hmH - 1)) - 0.5) * TERRAIN_DEPTH;
      for (let c = 0; c < hmW; c++) {
        const wx = ((c / (hmW - 1)) - 0.5) * TERRAIN_WIDTH;
        const h = evalTerrainCpu(wx, wz, 4);
        hmRaw[r * hmW + c] = h;
        if (h < hMin) hMin = h;
        if (h > hMax) hMax = h;
      }
    }
    const hRange = Math.max(hMax - hMin, 1.0);
    const hmBytes = new Uint8Array(hmW * hmH * 4);
    for (let i = 0; i < hmW * hmH; i++) {
      const byteVal = Math.max(0, Math.min(255, Math.round(((hmRaw[i] - hMin) / hRange) * 255)));
      hmBytes[i * 4] = byteVal;
      hmBytes[i * 4 + 1] = byteVal;
      hmBytes[i * 4 + 2] = byteVal;
      hmBytes[i * 4 + 3] = 255;
    }
    const heightMapTex = new THREE.DataTexture(hmBytes, hmW, hmH, THREE.RGBAFormat, THREE.UnsignedByteType);
    heightMapTex.minFilter = THREE.LinearFilter;
    heightMapTex.magFilter = THREE.LinearFilter;
    heightMapTex.wrapS = THREE.ClampToEdgeWrapping;
    heightMapTex.wrapT = THREE.ClampToEdgeWrapping;
    heightMapTex.needsUpdate = true;

    // 1. Sky Dome with Stars & Alpenglow Scattering
    const skyGeo = new THREE.SphereGeometry(320, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: sunDir.clone() },
        uTime: { value: 0 },
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. Procedural 3D Himalayan Mountain Range (displaced once on CPU with analytical normals)
    const segX = isMobile ? 96 : 160;
    const segZ = isMobile ? 72 : 120;
    const terrainGeo = new THREE.PlaneGeometry(TERRAIN_WIDTH, TERRAIN_DEPTH, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const normAttr = terrainGeo.attributes.normal;
    const normalEps = 0.32;
    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i);
      const lz = posAttr.getZ(i);
      const wx = lx;
      const wz = lz + TERRAIN_Z_OFFSET;
      const h = evalTerrainCpu(wx, wz, 5);
      posAttr.setY(i, h);

      const hL = evalTerrainCpu(wx - normalEps, wz, 6);
      const hR = evalTerrainCpu(wx + normalEps, wz, 6);
      const hD = evalTerrainCpu(wx, wz - normalEps, 6);
      const hU = evalTerrainCpu(wx, wz + normalEps, 6);
      const nx = hL - hR;
      const ny = 2.0 * normalEps;
      const nz = hD - hU;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      normAttr.setXYZ(i, nx * invLen, ny * invLen, nz * invLen);
    }
    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;

    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX_SHADER,
      fragmentShader: TERRAIN_FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: sunDir.clone() },
        uTime: { value: 0 },
        uHeightMap: { value: heightMapTex },
        uHeightMin: { value: hMin },
        uHeightRange: { value: hRange },
      },
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, 0, TERRAIN_Z_OFFSET);
    scene.add(terrainMesh);

    // 3. Layered Volumetric-Style Drifting Valley Clouds
    const cloudConfigs = isMobile
      ? [{ y: 8.6, offset: 0.25, opacity: 0.46 }]
      : [
          { y: 7.5, offset: 0.0, opacity: 0.42 },
          { y: 11.2, offset: 1.0, opacity: 0.28 },
        ];
    const cloudGeo = new THREE.PlaneGeometry(230, 175, 1, 1);
    cloudGeo.rotateX(-Math.PI / 2);

    const cloudMeshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = cloudConfigs.map((cfg) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CLOUD_VERTEX_SHADER,
        fragmentShader: CLOUD_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uLayerOffset: { value: cfg.offset },
          uOpacity: { value: cfg.opacity },
          uSunDir: { value: sunDir.clone() },
          uHeightMap: { value: heightMapTex },
          uHeightMin: { value: hMin },
          uHeightRange: { value: hRange },
        },
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(cloudGeo, mat);
      mesh.position.set(0, cfg.y, TERRAIN_Z_OFFSET);
      mesh.renderOrder = 2;
      scene.add(mesh);
      return mesh;
    });

    // 4. High-Altitude Wind-Blown Spindrift Ice Plumes around the summits
    const spindriftCount = isMobile ? 140 : 280;
    const spPositions = new Float32Array(spindriftCount * 3);
    const spScales = new Float32Array(spindriftCount);
    const spPhases = new Float32Array(spindriftCount);
    for (let i = 0; i < spindriftCount; i++) {
      spPositions[i * 3] = (Math.random() - 0.5) * 140;
      spPositions[i * 3 + 1] = 16 + Math.random() * 20;
      spPositions[i * 3 + 2] = -25 - Math.random() * 65;
      spScales[i] = 0.6 + Math.random() * 1.4;
      spPhases[i] = Math.random() * Math.PI * 2;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(spPositions, 3));
    spGeo.setAttribute("aScale", new THREE.BufferAttribute(spScales, 1));
    spGeo.setAttribute("aPhase", new THREE.BufferAttribute(spPhases, 1));

    const spMat = new THREE.ShaderMaterial({
      vertexShader: SPINDRIFT_VERTEX_SHADER,
      fragmentShader: SPINDRIFT_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const spindriftPoints = new THREE.Points(spGeo, spMat);
    spindriftPoints.renderOrder = 3;
    scene.add(spindriftPoints);

    // Subtle pointer parallax state
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetPointer.x = nx;
      targetPointer.y = ny;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const handleResize = () => {
      const { width, height } = getSize();
      if (width === 0 || height === 0) return;
      const aspect = width / height;
      camera.fov = getFovForAspect(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
      renderer.setSize(width, height, false);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Pause rendering completely when hero is scrolled out of viewport or tab is backgrounded
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = 0;
    let simTime = 0;
    let lastTimestamp = performance.now();
    let hasRenderedFirstFrame = false;

    const lookTarget = new THREE.Vector3();

    const renderFrame = (now: number) => {
      if (!isVisible || !isPageVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;
      simTime += dt * motionScale;

      // Smooth pointer damping
      currentPointer.x += (targetPointer.x - currentPointer.x) * Math.min(dt * 2.5, 1.0);
      currentPointer.y += (targetPointer.y - currentPointer.y) * Math.min(dt * 2.5, 1.0);

      // Breathing low-sun alpenglow shift
      const sunAzimuth = 0.72 + Math.sin(simTime * 0.08) * 0.14;
      const sunElevation = 0.185 + Math.sin(simTime * 0.05 + 0.8) * 0.035;
      sunDir.set(Math.sin(sunAzimuth), sunElevation, -Math.cos(sunAzimuth)).normalize();

      skyMat.uniforms.uSunDir.value.copy(sunDir);
      skyMat.uniforms.uTime.value = simTime;
      terrainMat.uniforms.uSunDir.value.copy(sunDir);
      terrainMat.uniforms.uTime.value = simTime;
      spMat.uniforms.uTime.value = simTime;
      for (let i = 0; i < cloudMeshes.length; i++) {
        cloudMeshes[i].material.uniforms.uTime.value = simTime;
        cloudMeshes[i].material.uniforms.uSunDir.value.copy(sunDir);
      }

      // Cinematic aerial dolly / drone arc above the glacial valley
      const camX = -8.5 + Math.sin(simTime * 0.09) * 7.5 + currentPointer.x * 2.2;
      const camY = 17.8 + Math.sin(simTime * 0.14 + 0.5) * 1.9 - currentPointer.y * 1.1;
      const camZ = 30.0 + Math.cos(simTime * 0.075) * 5.0;

      camera.position.set(camX, camY, camZ);
      skyMesh.position.copy(camera.position);

      lookTarget.set(
        11.5 + Math.sin(simTime * 0.065) * 3.5 + currentPointer.x * 1.4,
        13.2 + Math.cos(simTime * 0.11) * 0.9 - currentPointer.y * 0.8,
        -46.0
      );
      camera.lookAt(lookTarget);

      // Subtle cinematic camera roll during lateral sweep
      camera.rotateZ(Math.cos(simTime * 0.09) * 0.012);

      renderer.render(scene, camera);

      if (!hasRenderedFirstFrame) {
        hasRenderedFirstFrame = true;
        setIsReady(true);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isPageVisible) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      setWebglFailed(true);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      heightMapTex.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      cloudGeo.dispose();
      cloudMeshes.forEach((m) => m.material.dispose());
      spGeo.dispose();
      spMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <Image
        src="/images/hero-bg.webp"
        alt="Cinematic Mountains Background"
        fill
        priority
        className="object-cover select-none pointer-events-none"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full bg-night-sky select-none pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block transition-opacity duration-700 ${isReady ? "opacity-100" : "opacity-0"
          }`}
      />
    </div>
  );
}
