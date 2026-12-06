export interface SampledDot {
  /** Normalized x in [-1, 1] relative to the logo frame */
  nx: number;
  /** Normalized y in [-1, 1] relative to the logo frame */
  ny: number;
  /** Luminance strength in (0, 1] */
  luma: number;
  /** Relative dot radius scale in (0.35, 1.35] */
  size: number;
  /** RGB channels preserved from the source artwork */
  r: number;
  g: number;
  b: number;
  /** Depth layer in [-1, 1] for subtle parallax tilt */
  z: number;
  /** True if this dot sits on a bright diffraction star core */
  isCore: boolean;
}

export interface SampleOptions {
  /** Pixel stride between halftone grid samples */
  step: number;
  /** Minimum luminance [0..255] to keep a dot */
  threshold: number;
  /** Visual scale multiplier applied after bounding-box normalization */
  fitScale: number;
  /** Maximum number of dots returned */
  maxDots: number;
  /** Optional core luminance cutoff [0..255] */
  coreThreshold?: number;
}

export interface PairedParticleTarget {
  ax: number;
  ay: number;
  az: number;
  aSize: number;
  aAlpha: number;
  aR: number;
  aG: number;
  aB: number;
  aCore: boolean;

  bx: number;
  by: number;
  bz: number;
  bSize: number;
  bAlpha: number;
  bR: number;
  bG: number;
  bB: number;
  bCore: boolean;

  phase: number;
  twinkleSpeed: number;
}

/**
 * Deterministic hash in [0, 1) for stable organic variation without Math.random drift.
 */
export function deterministicHash(index: number): number {
  let x = (index + 1) * 374761393;
  x = (x ^ (x >> 13)) * 1274126177;
  x = x ^ (x >> 16);
  return (x >>> 0) / 4294967296;
}

/**
 * Samples an RGBA pixel buffer onto a crisp halftone matrix with bounding-box
 * centering so both logos lock cleanly to the same optical origin.
 */
export function samplePixelsToDots(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  options: SampleOptions
): SampledDot[] {
  const step = Math.max(1, Math.round(options.step));
  const threshold = options.threshold;
  const coreThreshold = options.coreThreshold ?? 232;

  interface RawDot {
    x: number;
    y: number;
    luma: number;
    r: number;
    g: number;
    b: number;
    isCore: boolean;
  }

  const raw: RawDot[] = [];
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      let bestLuma = -1;
      let bestR = 0;
      let bestG = 0;
      let bestB = 0;
      let bestX = x;
      let bestY = y;

      const yEnd = Math.min(height, y + step);
      const xEnd = Math.min(width, x + step);
      for (let sy = y; sy < yEnd; sy++) {
        for (let sx = x; sx < xEnd; sx++) {
          const idx = (sy * width + sx) * 4;
          const a = rgba[idx + 3] / 255;
          if (a < 0.15) continue;
          const r = rgba[idx];
          const g = rgba[idx + 1];
          const b = rgba[idx + 2];
          const lumaRaw = (0.2126 * r + 0.7152 * g + 0.0722 * b) * a;
          if (lumaRaw > bestLuma) {
            bestLuma = lumaRaw;
            bestR = r;
            bestG = g;
            bestB = b;
            bestX = sx;
            bestY = sy;
          }
        }
      }

      if (bestLuma < threshold) continue;

      if (bestX < minX) minX = bestX;
      if (bestX > maxX) maxX = bestX;
      if (bestY < minY) minY = bestY;
      if (bestY > maxY) maxY = bestY;

      const normLuma = Math.min(1, Math.max(0.1, (bestLuma - threshold) / (255 - threshold)));
      raw.push({
        x: bestX,
        y: bestY,
        luma: normLuma,
        r: Math.min(255, Math.round(bestR * 0.92 + 24)),
        g: Math.min(255, Math.round(bestG * 0.92 + 24)),
        b: Math.min(255, Math.round(bestB * 0.92 + 26)),
        isCore: bestLuma >= coreThreshold,
      });
    }
  }

  if (raw.length === 0) return [];

  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const invHalfSpan = (2 / span) * options.fitScale;

  // Deterministic stride reduction if dot count exceeds budget, preserving bright cores first.
  let selected = raw;
  if (raw.length > options.maxDots) {
    const stride = raw.length / options.maxDots;
    const reduced: RawDot[] = [];
    for (let i = 0; i < options.maxDots; i++) {
      const pick = raw[Math.min(raw.length - 1, Math.floor(i * stride))];
      reduced.push(pick);
    }
    selected = reduced;
  }

  return selected.map((d, i) => {
    const nx = (d.x - centerX) * invHalfSpan;
    const ny = (d.y - centerY) * invHalfSpan;
    const radial = Math.hypot(nx, ny);
    // Slight depth separation: outer rings slightly closer/further for celestial parallax
    const z = Math.sin(nx * 2.1 + ny * 1.4) * 0.45 + (d.isCore ? 0.35 : (0.5 - radial) * 0.25);
    const size = 0.42 + Math.pow(d.luma, 0.72) * 0.92 + (deterministicHash(i) - 0.5) * 0.06;

    return {
      nx,
      ny,
      luma: d.luma,
      size,
      r: d.r,
      g: d.g,
      b: d.b,
      z,
      isCore: d.isCore,
    };
  });
}

function radialSortKey(dot: SampledDot): number {
  const r = Math.hypot(dot.nx, dot.ny);
  const ring = Math.min(10, Math.floor(r * 7));
  const angle = Math.atan2(dot.ny, dot.nx) + Math.PI; // [0, 2PI]
  return ring * 10 + angle;
}

/**
 * Pairs two logo dot sets into a single fixed-length particle array so transitions
 * flow in graceful orbital spirals instead of chaotic linear crossings.
 */
export function pairDotSets(
  setA: SampledDot[],
  setB: SampledDot[],
  maxCount: number
): PairedParticleTarget[] {
  const sortedA = [...setA].sort((u, v) => radialSortKey(u) - radialSortKey(v));
  const sortedB = [...setB].sort((u, v) => radialSortKey(u) - radialSortKey(v));

  const count = Math.min(maxCount, Math.max(sortedA.length, sortedB.length));
  const result: PairedParticleTarget[] = [];

  for (let i = 0; i < count; i++) {
    const h1 = deterministicHash(i * 3 + 1);
    const h2 = deterministicHash(i * 3 + 2);

    const hasA = i < sortedA.length;
    const hasB = i < sortedB.length;

    const a = hasA ? sortedA[i] : null;
    const b = hasB ? sortedB[i] : null;

    // Inactive overflow dots rest softly in an outer ambient starfield ring
    const ambientAngle = h1 * Math.PI * 2;
    const ambientRadius = 1.05 + h2 * 0.55;
    const ambX = Math.cos(ambientAngle) * ambientRadius;
    const ambY = Math.sin(ambientAngle) * ambientRadius * 0.68;

    result.push({
      ax: a ? a.nx : ambX,
      ay: a ? a.ny : ambY,
      az: a ? a.z : -0.6,
      aSize: a ? a.size : 0.45,
      aAlpha: a ? 0.24 + a.luma * 0.76 : 0.0,
      aR: a ? a.r : 220,
      aG: a ? a.g : 226,
      aB: a ? a.b : 240,
      aCore: a ? a.isCore : false,

      bx: b ? b.nx : ambX,
      by: b ? b.ny : ambY,
      bz: b ? b.z : -0.6,
      bSize: b ? b.size : 0.45,
      bAlpha: b ? 0.28 + b.luma * 0.72 : 0.0,
      bR: b ? b.r : 235,
      bG: b ? b.g : 240,
      bB: b ? b.b : 252,
      bCore: b ? b.isCore : false,

      phase: h1 * Math.PI * 2,
      twinkleSpeed: 0.7 + h2 * 1.9,
    });
  }

  return result;
}
