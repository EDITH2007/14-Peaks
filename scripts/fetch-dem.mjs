import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const PEAKS = [
  { id: "everest", lat: 27.9881, lng: 86.925, heightMeters: 8848 },
  { id: "k2", lat: 35.8813, lng: 76.5133, heightMeters: 8611 },
  { id: "kangchenjunga", lat: 27.7025, lng: 88.1478, heightMeters: 8586 },
  { id: "lhotse", lat: 27.9617, lng: 86.9333, heightMeters: 8516 },
  { id: "makalu", lat: 27.8897, lng: 87.0886, heightMeters: 8485 },
  { id: "cho-oyu", lat: 28.0942, lng: 86.6608, heightMeters: 8188 },
  { id: "dhaulagiri", lat: 28.6983, lng: 83.4875, heightMeters: 8167 },
  { id: "manaslu", lat: 28.5497, lng: 84.5619, heightMeters: 8163 },
  { id: "nanga-parbat", lat: 35.2375, lng: 74.5892, heightMeters: 8126 },
  { id: "annapurna", lat: 28.5961, lng: 83.8203, heightMeters: 8091 },
  { id: "gasherbrum-i", lat: 35.7244, lng: 76.6961, heightMeters: 8080 },
  { id: "broad-peak", lat: 35.8122, lng: 76.565, heightMeters: 8051 },
  { id: "gasherbrum-ii", lat: 35.7583, lng: 76.6533, heightMeters: 8035 },
  { id: "shishapangma", lat: 28.3525, lng: 85.7792, heightMeters: 8027 },
];

const REGION_BOUNDS = {
  minLat: 26.8,
  maxLat: 36.8,
  minLng: 73.6,
  maxLng: 89.2,
  cols: 200,
  rows: 128,
  zoom: 7,
};

const PEAK_GRID_SIZE = 112;
const PEAK_SPAN_KM = 15.0;
const PEAK_ZOOM = 12;

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buffer) {
  const signature = "89504e470d0a1a0a";
  if (buffer.subarray(0, 8).toString("hex") !== signature) {
    throw new Error("Invalid PNG signature");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buffer.subarray(offset + 8, offset + 8 + length);

    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }

    offset += 12 + length;
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}`);
  }

  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const pixels = new Uint8Array(width * height * bpp);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    const filterType = raw[rowStart];
    const outRow = y * stride;
    const prevRow = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const filt = raw[rowStart + 1 + x];
      const a = x >= bpp ? pixels[outRow + x - bpp] : 0;
      const b = y > 0 ? pixels[prevRow + x] : 0;
      const c = y > 0 && x >= bpp ? pixels[prevRow + x - bpp] : 0;

      let recon = 0;
      switch (filterType) {
        case 0:
          recon = filt;
          break;
        case 1:
          recon = (filt + a) & 0xff;
          break;
        case 2:
          recon = (filt + b) & 0xff;
          break;
        case 3:
          recon = (filt + ((a + b) >> 1)) & 0xff;
          break;
        case 4:
          recon = (filt + paethPredictor(a, b, c)) & 0xff;
          break;
        default:
          throw new Error(`Unknown PNG filter type ${filterType}`);
      }
      pixels[outRow + x] = recon;
    }
  }

  return { width, height, bpp, pixels };
}

function latLngToTileFrac(lat, lng, zoom) {
  const n = Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

const tileCache = new Map();

async function fetchWithRetry(url, attempts = 4) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      lastErr = err;
      console.warn(`  Retry ${i + 1}/${attempts} for ${url}: ${err?.message}`);
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw new Error(`Failed to fetch ${url} after ${attempts} attempts: ${lastErr?.message}`);
}

let activeDownloads = 0;
const MAX_CONCURRENT = 6;
const waitQueue = [];

async function scheduleTileDownload(fn) {
  if (activeDownloads >= MAX_CONCURRENT) {
    await new Promise((resolve) => waitQueue.push(resolve));
  }
  activeDownloads++;
  try {
    return await fn();
  } finally {
    activeDownloads--;
    const next = waitQueue.shift();
    if (next) next();
  }
}

function fetchTerrariumTile(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (tileCache.has(key)) return tileCache.get(key);

  const promise = scheduleTileDownload(async () => {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    const buf = await fetchWithRetry(url);
    const decoded = decodePng(buf);

    const elevations = new Float32Array(decoded.width * decoded.height);
    for (let i = 0; i < decoded.width * decoded.height; i++) {
      const idx = i * decoded.bpp;
      const r = decoded.pixels[idx];
      const g = decoded.pixels[idx + 1];
      const b = decoded.pixels[idx + 2];
      elevations[i] = r * 256 + g + b / 256 - 32768;
    }

    return { width: decoded.width, height: decoded.height, elevations };
  });

  tileCache.set(key, promise);
  return promise;
}

async function sampleElevationBilinear(lat, lng, zoom) {
  const { x: txFrac, y: tyFrac } = latLngToTileFrac(lat, lng, zoom);
  const pxGlobal = txFrac * 256 - 0.5;
  const pyGlobal = tyFrac * 256 - 0.5;

  const x0 = Math.floor(pxGlobal);
  const y0 = Math.floor(pyGlobal);
  const fx = pxGlobal - x0;
  const fy = pyGlobal - y0;

  async function getPixelElev(gx, gy) {
    const tileX = Math.floor(gx / 256);
    const tileY = Math.floor(gy / 256);
    const localX = ((gx % 256) + 256) % 256;
    const localY = ((gy % 256) + 256) % 256;
    const tile = await fetchTerrariumTile(zoom, tileX, tileY);
    return tile.elevations[localY * tile.width + localX];
  }

  const [e00, e10, e01, e11] = await Promise.all([
    getPixelElev(x0, y0),
    getPixelElev(x0 + 1, y0),
    getPixelElev(x0, y0 + 1),
    getPixelElev(x0 + 1, y0 + 1),
  ]);

  const top = e00 * (1 - fx) + e10 * fx;
  const bot = e01 * (1 - fx) + e11 * fx;
  return top * (1 - fy) + bot * fy;
}

function quantizeGrid(elevations) {
  let min = Infinity;
  let max = -Infinity;
  let maxIdx = 0;
  for (let i = 0; i < elevations.length; i++) {
    const v = elevations[i];
    if (v < min) min = v;
    if (v > max) {
      max = v;
      maxIdx = i;
    }
  }
  const range = Math.max(max - min, 1);
  const u16 = new Uint16Array(elevations.length);
  for (let i = 0; i < elevations.length; i++) {
    u16[i] = Math.round(((elevations[i] - min) / range) * 65535);
  }
  return { min, max, maxIdx, u16 };
}

async function main() {
  const outDir = path.resolve(process.cwd(), "public", "dem");
  fs.mkdirSync(outDir, { recursive: true });

  const chunks = [];
  let byteOffset = 0;

  console.log("Fetching regional Himalaya & Karakoram DEM...");
  const regionElev = new Float32Array(REGION_BOUNDS.cols * REGION_BOUNDS.rows);
  for (let r = 0; r < REGION_BOUNDS.rows; r++) {
    // r=0 is north (maxLat), r=rows-1 is south (minLat)
    const v = r / (REGION_BOUNDS.rows - 1);
    const lat = REGION_BOUNDS.maxLat - v * (REGION_BOUNDS.maxLat - REGION_BOUNDS.minLat);
    const rowPromises = [];
    for (let c = 0; c < REGION_BOUNDS.cols; c++) {
      const u = c / (REGION_BOUNDS.cols - 1);
      const lng = REGION_BOUNDS.minLng + u * (REGION_BOUNDS.maxLng - REGION_BOUNDS.minLng);
      rowPromises.push(sampleElevationBilinear(lat, lng, REGION_BOUNDS.zoom));
    }
    const vals = await Promise.all(rowPromises);
    for (let c = 0; c < REGION_BOUNDS.cols; c++) {
      regionElev[r * REGION_BOUNDS.cols + c] = vals[c];
    }
  }

  const regionQuant = quantizeGrid(regionElev);
  const regionBytes = Buffer.from(regionQuant.u16.buffer, regionQuant.u16.byteOffset, regionQuant.u16.byteLength);

  const atlas = {
    version: 1,
    source: "AWS Open Data Terrarium / NASA SRTM DEM",
    region: {
      ...REGION_BOUNDS,
      minElev: Math.round(regionQuant.min),
      maxElev: Math.round(regionQuant.max),
      dataBase64: regionBytes.toString("base64"),
    },
    peaks: {},
  };
  console.log(`Region DEM range: ${Math.round(regionQuant.min)}m - ${Math.round(regionQuant.max)}m`);

  for (const peak of PEAKS) {
    console.log(`Fetching z=${PEAK_ZOOM} DEM for ${peak.id} (${peak.lat}, ${peak.lng})...`);
    const halfSpanMeters = (PEAK_SPAN_KM * 1000) / 2;
    const metersPerDegLat = 111320;
    const metersPerDegLng = 111320 * Math.cos((peak.lat * Math.PI) / 180);

    const grid = new Float32Array(PEAK_GRID_SIZE * PEAK_GRID_SIZE);
    for (let r = 0; r < PEAK_GRID_SIZE; r++) {
      // North (-Z) at r=0, South (+Z) at r=N-1
      const ny = 1 - (2 * r) / (PEAK_GRID_SIZE - 1);
      const lat = peak.lat + (ny * halfSpanMeters) / metersPerDegLat;
      const rowPromises = [];
      for (let c = 0; c < PEAK_GRID_SIZE; c++) {
        // West (-X) at c=0, East (+X) at c=N-1
        const nx = (2 * c) / (PEAK_GRID_SIZE - 1) - 1;
        const lng = peak.lng + (nx * halfSpanMeters) / metersPerDegLng;
        rowPromises.push(sampleElevationBilinear(lat, lng, PEAK_ZOOM));
      }
      const rowVals = await Promise.all(rowPromises);
      for (let c = 0; c < PEAK_GRID_SIZE; c++) {
        grid[r * PEAK_GRID_SIZE + c] = rowVals[c];
      }
    }

    const quant = quantizeGrid(grid);
    const summitRow = Math.floor(quant.maxIdx / PEAK_GRID_SIZE);
    const summitCol = quant.maxIdx % PEAK_GRID_SIZE;
    const bytes = Buffer.from(quant.u16.buffer, quant.u16.byteOffset, quant.u16.byteLength);

    atlas.peaks[peak.id] = {
      gridSize: PEAK_GRID_SIZE,
      spanKm: PEAK_SPAN_KM,
      minElev: Math.round(quant.min),
      maxElev: Math.round(quant.max),
      summitCol,
      summitRow,
      dataBase64: bytes.toString("base64"),
    };
    console.log(
      `  ${peak.id}: DEM ${Math.round(quant.min)}m - ${Math.round(quant.max)}m (official ${peak.heightMeters}m) summit@(col=${summitCol}, row=${summitRow})`
    );
  }

  const outFile = path.join(outDir, "dem-atlas.json");
  fs.writeFileSync(outFile, JSON.stringify(atlas));
  console.log(`Saved DEM atlas to ${outFile} (${Math.round(fs.statSync(outFile).size / 1024)} KB, tiles fetched: ${tileCache.size})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
