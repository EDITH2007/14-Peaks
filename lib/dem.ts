export interface RegionDem {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
  cols: number;
  rows: number;
  minElev: number;
  maxElev: number;
  elevations: Float32Array;
}

export interface PeakDem {
  id: string;
  gridSize: number;
  spanKm: number;
  minElev: number;
  maxElev: number;
  summitCol: number;
  summitRow: number;
  elevations: Float32Array;
}

export interface DemAtlas {
  region: RegionDem;
  peaks: Record<string, PeakDem>;
}

interface RawAtlasJson {
  version: number;
  source: string;
  region: Omit<RegionDem, "elevations"> & {
    dataBase64: string;
  };
  peaks: Record<
    string,
    Omit<PeakDem, "id" | "elevations"> & {
      dataBase64: string;
    }
  >;
}

let atlasPromise: Promise<DemAtlas> | null = null;

function decodeBase64Elevations(
  base64: string,
  expectedCount: number,
  minElev: number,
  maxElev: number
): Float32Array {
  const binary = atob(base64);
  if (binary.length < expectedCount * 2) {
    throw new Error(
      `Corrupted DEM payload: expected ${expectedCount * 2} bytes, got ${binary.length}`
    );
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = new Float32Array(expectedCount);
  const range = Math.max(maxElev - minElev, 1);

  for (let i = 0; i < expectedCount; i++) {
    const u16 = view.getUint16(i * 2, true);
    out[i] = minElev + (u16 / 65535) * range;
  }
  return out;
}

export function loadDemAtlas(): Promise<DemAtlas> {
  if (atlasPromise) return atlasPromise;

  atlasPromise = (async () => {
    const res = await fetch("/dem/dem-atlas.json");
    if (!res.ok) {
      throw new Error(`Failed to load DEM terrain atlas (HTTP ${res.status})`);
    }

    const raw = (await res.json()) as RawAtlasJson;

    const region: RegionDem = {
      minLat: raw.region.minLat,
      maxLat: raw.region.maxLat,
      minLng: raw.region.minLng,
      maxLng: raw.region.maxLng,
      cols: raw.region.cols,
      rows: raw.region.rows,
      minElev: raw.region.minElev,
      maxElev: raw.region.maxElev,
      elevations: decodeBase64Elevations(
        raw.region.dataBase64,
        raw.region.cols * raw.region.rows,
        raw.region.minElev,
        raw.region.maxElev
      ),
    };

    const peaks: Record<string, PeakDem> = {};
    for (const [id, meta] of Object.entries(raw.peaks)) {
      peaks[id] = {
        id,
        gridSize: meta.gridSize,
        spanKm: meta.spanKm,
        minElev: meta.minElev,
        maxElev: meta.maxElev,
        summitCol: meta.summitCol,
        summitRow: meta.summitRow,
        elevations: decodeBase64Elevations(
          meta.dataBase64,
          meta.gridSize * meta.gridSize,
          meta.minElev,
          meta.maxElev
        ),
      };
    }

    return { region, peaks };
  })().catch((err) => {
    atlasPromise = null;
    throw err;
  });

  return atlasPromise;
}

export function sampleRegionElevation(region: RegionDem, lat: number, lng: number): number {
  const u = Math.max(0, Math.min(1, (lng - region.minLng) / (region.maxLng - region.minLng)));
  const v = Math.max(0, Math.min(1, (region.maxLat - lat) / (region.maxLat - region.minLat)));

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

  return (e00 * (1 - tc) + e10 * tc) * (1 - tr) + (e01 * (1 - tc) + e11 * tc) * tr;
}
