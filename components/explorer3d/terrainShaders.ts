export type ExplorerRenderMode = "alpenglow" | "topographic" | "lidar";

export const RENDER_MODE_INDEX: Record<ExplorerRenderMode, number> = {
  alpenglow: 0,
  topographic: 1,
  lidar: 2,
};

export const TERRAIN_VERTEX_SHADER = /* glsl */ `
  attribute float aElevation;
  attribute float aEdgeFade;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;
  varying float vElevation;
  varying float vEdgeFade;

  void main() {
    vElevation = aElevation;
    vEdgeFade = aEdgeFade;
    vLocalPos = position;

    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const TERRAIN_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormal;
  varying float vElevation;
  varying float vEdgeFade;

  uniform vec3 uSunDir;
  uniform float uTime;
  uniform int uRenderMode;
  uniform float uSelected;
  uniform float uHovered;
  uniform float uDimmed;
  uniform float uIsMassif;
  uniform float uGridScale;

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

  float ridgedDetail(vec2 p) {
    float sum = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      float n = vnoise(p);
      float r = 1.0 - abs(n * 2.0 - 1.0);
      sum += (r * r) * amp;
      p = rot * p * 2.15 + vec2(7.3, 19.1);
      amp *= 0.48;
    }
    return sum;
  }

  // Anti-aliased isoline helper using screen-space derivatives
  float contourLine(float val, float stepSize, float lineWidth) {
    float scaled = val / stepSize;
    float dist = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), 0.0001);
    return 1.0 - smoothstep(0.0, lineWidth, dist);
  }

  void main() {
    vec3 toCam = cameraPosition - vWorldPos;
    float dist = length(toCam);
    vec3 V = toCam / max(dist, 0.0001);
    vec3 L = normalize(uSunDir);

    // Base geometric normal from real NASA/SRTM DEM
    vec3 baseN = normalize(vNormal);

    // Procedural high-frequency rock crag & snow-drift normal perturbation (skipped at distance)
    vec2 noiseCoord = vWorldPos.xz * mix(2.2, 6.5, uIsMassif);
    float detailStrength = mix(0.28, 0.48, uIsMassif) * (1.0 - smoothstep(18.0, 42.0, dist));
    float dC = 0.45;
    vec3 N = baseN;
    if (detailStrength > 0.01) {
      float eps = 0.035;
      dC = ridgedDetail(noiseCoord);
      float dX = ridgedDetail(noiseCoord + vec2(eps, 0.0));
      float dZ = ridgedDetail(noiseCoord + vec2(0.0, eps));
      vec3 microPerturb = vec3((dC - dX) / eps, 0.0, (dC - dZ) / eps) * detailStrength * 0.075;
      N = normalize(baseN + microPerturb);
    }

    float NdotL = max(dot(N, L), 0.0);
    float flatness = clamp(N.y, 0.0, 1.0);
    float elev = vElevation;

    // Fine mineral & snow grain
    float grain = vnoise(noiseCoord * 3.1);
    float macroVar = vnoise(vWorldPos.xz * 1.15);
    float strata = sin(elev * 0.032 + macroVar * 4.5) * 0.5 + 0.5;

    // --- Physically-motivated Himalayan material classification ---
    // Low valleys & plains (< 3600m) -> deep alpine shadow & slate
    // Mid-altitude rock & moraine (3600m - 5400m) -> dark granite & gneiss strata
    // Glacier & high snow (> 5000m) -> slope-dependent ice & snow accumulation
    float valleyFactor = 1.0 - smoothstep(1800.0, 4200.0, elev);
    float snowLine = 5050.0 + (macroVar - 0.5) * 650.0 - flatness * 550.0;
    float altSnowMask = smoothstep(snowLine - 450.0, snowLine + 650.0, elev);

    // Steep rock faces (> ~52 deg) shed snow, exposing sheer black granite walls (like Makalu & Lhotse South Face)
    float slopeHold = smoothstep(0.38, 0.70, flatness + (dC - 0.4) * 0.22);
    float snowMask = clamp(altSnowMask * slopeHold + smoothstep(7600.0, 8450.0, elev) * 0.45, 0.0, 1.0);

    // Blue glacier ice appears in mid-to-high concave chutes & transition slopes
    float glacierBand = smoothstep(4800.0, 5600.0, elev) * (1.0 - smoothstep(7100.0, 8100.0, elev));
    float icePatch = glacierBand * smoothstep(0.32, 0.58, slopeHold) * (1.0 - smoothstep(0.62, 0.85, slopeHold));

    // Palette matching Summit Atlas
    vec3 valleySlate   = vec3(0.036, 0.052, 0.088);
    vec3 deepGranite   = vec3(0.068, 0.086, 0.128);
    vec3 exposedRidge  = vec3(0.155, 0.188, 0.245);
    vec3 strataWarm    = vec3(0.215, 0.195, 0.210); // Subtle Yellow Band / metamorphic tint

    vec3 rockCol = mix(deepGranite, exposedRidge, strata * 0.55 + grain * 0.45);
    rockCol = mix(rockCol, strataWarm, smoothstep(6900.0, 7700.0, elev) * (1.0 - smoothstep(7700.0, 8250.0, elev)) * 0.35);
    rockCol = mix(rockCol, valleySlate, valleyFactor * 0.8);

    vec3 deepIce       = vec3(0.180, 0.431, 0.557); // #2E6E8E
    vec3 glacierBright = vec3(0.435, 0.722, 0.851); // #6FB8D9
    vec3 snowWhite     = vec3(0.935, 0.955, 0.985); // #F4F7FA+

    vec3 iceCol  = mix(deepIce, glacierBright, grain * 0.65 + 0.2);
    vec3 snowCol = mix(snowWhite, iceCol, icePatch * 0.62);
    vec3 albedo  = mix(rockCol, snowCol, snowMask);

    // --- Alpenglow & Glacier Lighting ---
    float elevNorm = smoothstep(4800.0, 8700.0, elev);
    vec3 alpenglowRose  = vec3(0.851, 0.478, 0.424); // #D97A6C
    vec3 alpenglowAmber = vec3(0.945, 0.705, 0.415); // #E8A75C+
    vec3 sunCol = mix(vec3(0.92, 0.78, 0.72), mix(alpenglowRose, alpenglowAmber, 0.45 + 0.55 * elevNorm), 0.35 + 0.65 * elevNorm);

    // Soft self-shadow approximation from macro slope + hemisphere sky
    float macroNdotL = max(dot(baseN, L), 0.0);
    float shadowTerm = smoothstep(-0.08, 0.28, macroNdotL);
    vec3 direct = sunCol * NdotL * (0.45 + 0.95 * shadowTerm) * (1.15 + 0.45 * elevNorm);

    // Cool cobalt glacier sky fill on shadowed faces
    float skyFill = 0.5 + 0.5 * N.y;
    vec3 ambientFill = mix(vec3(0.055, 0.090, 0.165), vec3(0.165, 0.285, 0.435), skyFill);
    vec3 warmBounce = alpenglowRose * 0.07 * (1.0 - skyFill) * elevNorm;

    // Specular ice glint
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), mix(16.0, 44.0, snowMask)) * snowMask * shadowTerm;
    vec3 specCol = alpenglowAmber * spec * 0.32;

    // Fresnel alpenglow rim on sharp ridges
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
    float rimIntensity = (0.10 + 0.26 * elevNorm) * (0.5 + 0.5 * uIsMassif);
    vec3 rimCol = mix(glacierBright, alpenglowAmber, elevNorm) * fresnel * rimIntensity;

    vec3 litColor = albedo * (direct + ambientFill + warmBounce) + specCol + rimCol;

    // Subtle elevation contour lines on the regional base and hovered/selected massifs
    float deathZoneLine = contourLine(elev - 8000.0, 50000.0, 1.8) * step(7920.0, elev) * step(elev, 8080.0);
    if (uIsMassif > 0.5 && (uSelected > 0.5 || uHovered > 0.5)) {
      float pulse = 0.75 + 0.25 * sin(uTime * 3.0);
      vec3 dzColor = mix(alpenglowRose, alpenglowAmber, uSelected);
      litColor = mix(litColor, dzColor * 1.45, deathZoneLine * 0.85 * pulse);
    }

    // Subtle topographic graticule on the regional slab
    if (uIsMassif < 0.5) {
      float minorC = contourLine(elev, 500.0, 0.9);
      litColor = mix(litColor, vec3(0.18, 0.43, 0.56), minorC * 0.12);
    }

    vec3 finalColor = litColor;

    // --- Mode 1: Topographic GIS Contours ---
    if (uRenderMode == 1) {
      float topoShade = 0.35 + 0.65 * NdotL;
      vec3 baseTopo = mix(vec3(0.035, 0.050, 0.088), vec3(0.085, 0.135, 0.210), smoothstep(1500.0, 8500.0, elev));
      baseTopo *= topoShade;

      float c250  = contourLine(elev, 250.0, 0.95);
      float c1000 = contourLine(elev, 1000.0, 1.45);

      baseTopo = mix(baseTopo, vec3(0.180, 0.431, 0.557), c250 * 0.42);
      baseTopo = mix(baseTopo, vec3(0.435, 0.722, 0.851), c1000 * 0.85);
      baseTopo = mix(baseTopo, vec3(0.95, 0.62, 0.36) * 1.35, deathZoneLine * 0.95);
      finalColor = baseTopo;
    }

    // --- Mode 2: LiDAR / Telemetry Grid ---
    if (uRenderMode == 2) {
      vec3 lidarBg = vec3(0.025, 0.035, 0.060) + vec3(0.03, 0.07, 0.12) * NdotL;
      vec2 gridUv = vWorldPos.xz * mix(2.0, 6.0, uIsMassif);
      vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), 0.0001);
      float gridLine = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);

      float c300 = contourLine(elev, 300.0, 1.15);
      vec3 scanCol = mix(vec3(0.18, 0.55, 0.75), alpenglowAmber, smoothstep(5500.0, 8600.0, elev));
      finalColor = lidarBg + scanCol * (gridLine * 0.38 + c300 * 0.55) + alpenglowRose * deathZoneLine * 0.9;
    }

    // Highlight rim when hovered or selected
    if (uIsMassif > 0.5) {
      float highlight = max(uSelected * 0.22, uHovered * 0.14);
      vec3 hlCol = mix(alpenglowRose, alpenglowAmber, uSelected);
      finalColor += hlCol * fresnel * highlight * 2.2;
    }

    // Dim non-selected peaks slightly when inspecting a focused peak
    finalColor *= mix(1.0, 0.42, uDimmed);

    // Distance atmospheric aerial perspective matching the night-sky canvas
    float fogFactor = smoothstep(26.0, 56.0, dist);
    finalColor = mix(finalColor, vec3(0.043, 0.059, 0.102), fogFactor * 0.85);

    // Soft alpha feather at massif outer boundary so it merges cleanly into the relief map
    float alpha = uIsMassif > 0.5 ? smoothstep(0.0, 0.22, vEdgeFade) : 1.0;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;
