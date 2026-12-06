import { useEffect, useRef, useState } from 'react';
import {
  BRAND_ASSETS,
  type LogoMode,
  type PointerFieldMode,
  type SplashSettings,
} from '../lib/brandAssets';
import {
  deterministicHash,
  pairDotSets,
  samplePixelsToDots,
  type SampledDot,
} from '../lib/halftoneSampler';
import {
  computeIntroProgress,
  createParticleStates,
  stepParticles,
  stepShockwaves,
  type ParticleState,
  type Shockwave,
} from '../lib/particlePhysics';
import { playPulseTone } from '../lib/audioEngine';

export interface ReadyAssetsPayload {
  orbitalDataUrl: string;
  markDataUrl: string;
  particleCount: number;
}

interface HalftoneSplashCanvasProps {
  mode: LogoMode;
  pointerMode: PointerFieldMode;
  settings: SplashSettings;
  replayNonce: number;
  pulseNonce: number;
  autostart: boolean;
  dimmed?: boolean;
  onAssetsReady?: (payload: ReadyAssetsPayload) => void;
  onPulse?: () => void;
}

interface BackgroundStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  depth: number;
}

interface StarFlareCluster {
  nx: number;
  ny: number;
  strength: number;
  phase: number;
}

interface DotSpriteBucket {
  canvas: HTMLCanvasElement;
  half: number;
}

interface PrebakedSprites {
  pure: DotSpriteBucket[];
  warm: DotSpriteBucket[];
  cool: DotSpriteBucket[];
  halo: HTMLCanvasElement;
  flare: HTMLCanvasElement;
}

/**
 * Creates a crisp circular halftone dot sprite at an exact integer pixel size
 * so drawImage(sprite, x | 0, y | 0) uses zero software resampling.
 */
function createSizedDotSprite(diameter: number, rgb: string): DotSpriteBucket {
  const size = Math.max(4, Math.ceil(diameter) + 2);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const half = size * 0.5;
    const r = diameter * 0.5;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, r);
    grad.addColorStop(0, `rgba(${rgb}, 1)`);
    grad.addColorStop(0.62, `rgba(${rgb}, 0.94)`);
    grad.addColorStop(0.88, `rgba(${rgb}, 0.35)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return { canvas: c, half: Math.round(size * 0.5) };
}

function createDotSpriteRow(rgb: string): DotSpriteBucket[] {
  // 5 discrete crisp halftone sizes (px diameter)
  return [3, 4.5, 6, 8, 10].map((d) => createSizedDotSprite(d, rgb));
}

function createHaloSprite(): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
    grad.addColorStop(0, 'rgba(239, 232, 218, 0.20)');
    grad.addColorStop(0.38, 'rgba(188, 204, 230, 0.08)');
    grad.addColorStop(0.72, 'rgba(120, 134, 160, 0.025)');
    grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return c;
}

function createFlareSprite(): HTMLCanvasElement {
  const size = 160;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const core = ctx.createRadialGradient(half, half, 0, half, half, 24);
    core.addColorStop(0, 'rgba(255, 253, 248, 0.96)');
    core.addColorStop(0.35, 'rgba(244, 238, 226, 0.34)');
    core.addColorStop(1, 'rgba(244, 238, 226, 0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, size, size);

    const hGrad = ctx.createLinearGradient(0, half, size, half);
    hGrad.addColorStop(0, 'rgba(255, 250, 240, 0)');
    hGrad.addColorStop(0.45, 'rgba(255, 252, 245, 0.5)');
    hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
    hGrad.addColorStop(0.55, 'rgba(255, 252, 245, 0.5)');
    hGrad.addColorStop(1, 'rgba(255, 250, 240, 0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, half - 1, size, 2);

    const vGrad = ctx.createLinearGradient(half, 0, half, size);
    vGrad.addColorStop(0, 'rgba(255, 250, 240, 0)');
    vGrad.addColorStop(0.45, 'rgba(255, 252, 245, 0.5)');
    vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
    vGrad.addColorStop(0.55, 'rgba(255, 252, 245, 0.5)');
    vGrad.addColorStop(1, 'rgba(255, 250, 240, 0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(half - 1, 0, 2, size);
  }
  return c;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function sampleLoadedImage(
  img: HTMLImageElement,
  targetWidth: number,
  step: number,
  threshold: number,
  fitScale: number,
  maxDots: number,
  coreThreshold: number
): { dots: SampledDot[]; exportDataUrl: string } {
  const scale = targetWidth / img.width;
  const w = Math.max(1, Math.round(targetWidth));
  const h = Math.max(1, Math.round(img.height * scale));

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = w;
  sampleCanvas.height = h;
  const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sctx) {
    return { dots: [], exportDataUrl: '' };
  }
  sctx.drawImage(img, 0, 0, w, h);
  const imageData = sctx.getImageData(0, 0, w, h);
  const dots = samplePixelsToDots(imageData.data, w, h, {
    step,
    threshold,
    fitScale,
    maxDots,
    coreThreshold,
  });

  const exportWidth = Math.min(img.width, 840);
  const exportScale = exportWidth / img.width;
  const expCanvas = document.createElement('canvas');
  expCanvas.width = Math.round(exportWidth);
  expCanvas.height = Math.round(img.height * exportScale);
  const ectx = expCanvas.getContext('2d');
  if (ectx) {
    ectx.drawImage(img, 0, 0, expCanvas.width, expCanvas.height);
  }
  const exportDataUrl = expCanvas.toDataURL('image/jpeg', 0.88);

  return { dots, exportDataUrl };
}

function extractStarFlares(dots: SampledDot[]): StarFlareCluster[] {
  const candidates = dots
    .filter((d) => d.isCore && Math.hypot(d.nx, d.ny) < 0.56)
    .sort((a, b) => b.luma - a.luma);

  const clusters: StarFlareCluster[] = [];
  for (const dot of candidates) {
    const tooClose = clusters.some(
      (c) => Math.hypot(c.nx - dot.nx, c.ny - dot.ny) < 0.12
    );
    if (!tooClose) {
      clusters.push({
        nx: dot.nx,
        ny: dot.ny,
        strength: dot.luma,
        phase: deterministicHash(clusters.length * 17 + 3) * Math.PI * 2,
      });
    }
    if (clusters.length >= 7) break;
  }
  return clusters;
}

export function HalftoneSplashCanvas({
  mode,
  pointerMode,
  settings,
  replayNonce,
  pulseNonce,
  autostart,
  dimmed = false,
  onAssetsReady,
  onPulse,
}: HalftoneSplashCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [particleCount, setParticleCount] = useState(0);

  const propsRef = useRef({
    mode,
    pointerMode,
    settings,
    autostart,
    dimmed,
    onAssetsReady,
    onPulse,
  });
  propsRef.current = {
    mode,
    pointerMode,
    settings,
    autostart,
    dimmed,
    onAssetsReady,
    onPulse,
  };

  const introStartRef = useRef<number>(performance.now());
  const particlesRef = useRef<ParticleState[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const flaresRef = useRef<StarFlareCluster[]>([]);
  const bgStarsRef = useRef<BackgroundStar[]>([]);
  const sizeRef = useRef({ width: 1440, height: 900 });
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const pointerRef = useRef({
    x: 720,
    y: 450,
    active: false,
    parallaxX: 0,
    parallaxY: 0,
  });

  // Wake canvas loop whenever returning from Brand Sheet view
  useEffect(() => {
    if (!dimmed) {
      wakeLoopRef.current?.();
    }
  }, [dimmed]);

  useEffect(() => {
    if (replayNonce === 0) return;
    introStartRef.current = performance.now();
    const { width, height } = sizeRef.current;
    const scalePx = Math.min(width * 0.42, height * 0.33);
    const cx = width * 0.5;
    const cy = height * 0.38;
    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x = cx + p.target.ax * scalePx + p.introOffsetX;
      p.y = cy + p.target.ay * scalePx + p.introOffsetY;
      p.vx = 0;
      p.vy = 0;
      p.alpha = 0;
    }
    wakeLoopRef.current?.();
  }, [replayNonce]);

  useEffect(() => {
    if (pulseNonce === 0) return;
    const { width, height } = sizeRef.current;
    shockwavesRef.current.push({
      x: width * 0.5,
      y: height * 0.38,
      radius: 14,
      maxRadius: Math.max(width, height) * 0.62,
      strength: 0.72,
      age: 0,
    });
    wakeLoopRef.current?.();
  }, [pulseNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let frameTimerId = 0;
    let rafId = 0;
    let loopRunning = false;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;

    const sprites: PrebakedSprites = {
      pure: createDotSpriteRow('246, 248, 255'),
      warm: createDotSpriteRow('248, 238, 218'),
      cool: createDotSpriteRow('216, 230, 255'),
      halo: createHaloSprite(),
      flare: createFlareSprite(),
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    const buildBgStars = (w: number, h: number) => {
      const count = w < 640 ? 70 : 125;
      bgStarsRef.current = Array.from({ length: count }, (_, i) => ({
        x: deterministicHash(i * 7 + 1) * w,
        y: deterministicHash(i * 7 + 2) * h,
        r: 0.8 + deterministicHash(i * 7 + 3) * 1.1,
        alpha: 0.1 + deterministicHash(i * 7 + 4) * 0.28,
        phase: deterministicHash(i * 7 + 5) * Math.PI * 2,
        depth: 0.3 + deterministicHash(i * 7 + 6) * 1.1,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width || window.innerWidth);
      const h = Math.max(320, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBgStars(w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (propsRef.current.dimmed) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const { width, height } = sizeRef.current;
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.active = true;
      shockwavesRef.current.push({
        x,
        y,
        radius: 10,
        maxRadius: Math.min(width, height) * 0.65,
        strength: 1,
        age: 0,
      });
      if (propsRef.current.settings.soundEnabled) {
        playPulseTone(x / Math.max(1, width));
      }
      propsRef.current.onPulse?.();
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('pointerdown', handlePointerDown);

    Promise.all([
      loadImage(BRAND_ASSETS.orbital.src),
      loadImage(BRAND_ASSETS.mark.src),
    ])
      .then(([orbitalImg, markImg]) => {
        if (cancelled) return;

        const orbitalSampled = sampleLoadedImage(
          orbitalImg,
          340,
          2,
          36,
          1.0,
          1900,
          230
        );
        const markSampled = sampleLoadedImage(
          markImg,
          248,
          2,
          54,
          0.62,
          1900,
          240
        );

        const paired = pairDotSets(orbitalSampled.dots, markSampled.dots, 1900);
        flaresRef.current = extractStarFlares(orbitalSampled.dots);

        const { width, height } = sizeRef.current;
        const scalePx = Math.min(width * 0.42, height * 0.33);
        const auto = propsRef.current.autostart || reducedMotion;
        particlesRef.current = createParticleStates(
          paired,
          width * 0.5,
          height * 0.38,
          scalePx,
          auto
        );
        introStartRef.current = auto ? performance.now() - 5000 : performance.now();
        setParticleCount(paired.length);
        setLoadState('ready');

        propsRef.current.onAssetsReady?.({
          orbitalDataUrl: orbitalSampled.exportDataUrl,
          markDataUrl: markSampled.exportDataUrl,
          particleCount: paired.length,
        });

        let lastTime = performance.now();

        const scheduleNext = () => {
          if (cancelled || propsRef.current.dimmed) {
            loopRunning = false;
            return;
          }
          // Yield a clean macrotask slice between frames so the browser compositor
          // can commit frames without ever starving UI or screenshot capture.
          frameTimerId = window.setTimeout(() => {
            if (!cancelled && !propsRef.current.dimmed) {
              rafId = requestAnimationFrame(render);
            } else {
              loopRunning = false;
            }
          }, 16);
        };

        const render = (now: number) => {
          if (cancelled) return;
          loopRunning = true;
          const dtSec = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;

          const { width: w, height: h } = sizeRef.current;
          const cx = w * 0.5;
          const cy = h * 0.38;
          const currentScalePx = Math.min(w * 0.42, h * 0.33);
          const timeSec = now * 0.001;
          const pState = propsRef.current;

          const introProgress = computeIntroProgress(
            now - introStartRef.current,
            2100,
            pState.autostart || reducedMotion
          );

          const targetPx = pointerRef.current.active
            ? (pointerRef.current.x - cx) / Math.max(1, w)
            : Math.sin(timeSec * 0.34) * 0.055;
          const targetPy = pointerRef.current.active
            ? (pointerRef.current.y - cy) / Math.max(1, h)
            : Math.cos(timeSec * 0.27) * 0.04;
          pointerRef.current.parallaxX += (targetPx - pointerRef.current.parallaxX) * 0.07;
          pointerRef.current.parallaxY += (targetPy - pointerRef.current.parallaxY) * 0.07;

          shockwavesRef.current = stepShockwaves(shockwavesRef.current, dtSec);

          stepParticles(particlesRef.current, dtSec, {
            mode: pState.mode,
            pointerMode: pState.pointerMode,
            width: w,
            height: h,
            centerX: cx,
            centerY: cy,
            scalePx: currentScalePx,
            pointerX: pointerRef.current.x,
            pointerY: pointerRef.current.y,
            pointerActive: pointerRef.current.active && !pState.dimmed,
            parallaxX: pointerRef.current.parallaxX,
            parallaxY: pointerRef.current.parallaxY,
            fieldRadius: pState.settings.fieldRadius,
            introProgress,
            reducedMotion,
            shockwaves: shockwavesRef.current,
          });

          // 1. Deep obsidian backdrop
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#050507';
          ctx.fillRect(0, 0, w, h);

          // 2. Ambient nebula halo
          const haloSize = currentScalePx * (pState.mode === 'orbital' ? 2.5 : 1.7);
          ctx.globalAlpha = (pState.mode === 'orbital' ? 0.85 : 0.45) * introProgress;
          ctx.drawImage(
            sprites.halo,
            (cx + pointerRef.current.parallaxX * 14 - haloSize * 0.5) | 0,
            (cy + pointerRef.current.parallaxY * 14 - haloSize * 0.5) | 0,
            haloSize | 0,
            haloSize | 0
          );

          // 3. Distant starfield
          ctx.fillStyle = '#E8EDF8';
          const bgStars = bgStarsRef.current;
          for (let i = 0; i < bgStars.length; i++) {
            const s = bgStars[i];
            const tw = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(timeSec * 1.2 + s.phase);
            ctx.globalAlpha = s.alpha * tw;
            const sx = (s.x + pointerRef.current.parallaxX * 10 * s.depth) | 0;
            const sy = (s.y + pointerRef.current.parallaxY * 10 * s.depth) | 0;
            ctx.fillRect(sx, sy, s.r, s.r);
          }

          // 4. Unscaled integer-blitted circular halftone dot sprites
          const particles = particlesRef.current;
          const modeDotScale = pState.mode === 'mark' ? 0.68 : 1.0;
          const sizeNormFactor = (currentScalePx / 185) * pState.settings.dotScale * modeDotScale;
          const shimmerAmp = reducedMotion ? 0 : pState.settings.shimmer * 0.22;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (p.alpha < 0.03) continue;

            const twinkle =
              shimmerAmp > 0
                ? 1 - shimmerAmp + shimmerAmp * (0.5 + 0.5 * Math.sin(timeSec * p.target.twinkleSpeed + p.target.phase))
                : 1;
            ctx.globalAlpha = Math.min(1, p.alpha * twinkle);

            const bucketIdx = Math.min(
              4,
              Math.max(0, Math.floor(p.size * sizeNormFactor * 2.15))
            );
            const row =
              p.r - p.b > 6
                ? sprites.warm
                : p.b - p.r > 6
                ? sprites.cool
                : sprites.pure;
            const sprite = row[bucketIdx];
            ctx.drawImage(
              sprite.canvas,
              (p.x - sprite.half) | 0,
              (p.y - sprite.half) | 0
            );
          }

          // 5. Optical 4-point diffraction flares on the 7 Pleiades star cores
          if (pState.mode === 'orbital' && introProgress > 0.4) {
            const flareFade = Math.min(1, (introProgress - 0.4) / 0.6);
            const flares = flaresRef.current;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < flares.length; i++) {
              const f = flares[i];
              const fx = cx + f.nx * currentScalePx + pointerRef.current.parallaxX * 22;
              const fy = cy + f.ny * currentScalePx + pointerRef.current.parallaxY * 22;
              const pulse = reducedMotion
                ? 1
                : 0.82 + 0.18 * Math.sin(timeSec * 1.85 + f.phase);
              const isCentral = Math.hypot(f.nx, f.ny) < 0.14;
              const size = (currentScalePx * (isCentral ? 0.56 : 0.24) * pulse) | 0;
              ctx.globalAlpha = (isCentral ? 0.68 : 0.44) * flareFade * pulse;
              ctx.drawImage(
                sprites.flare,
                (fx - size * 0.5) | 0,
                (fy - size * 0.5) | 0,
                size,
                size
              );
            }
            ctx.restore();
          }

          // 6. Shockwave rings
          if (shockwavesRef.current.length > 0) {
            ctx.strokeStyle = '#EFE5CF';
            ctx.lineWidth = 1.2;
            for (let i = 0; i < shockwavesRef.current.length; i++) {
              const wave = shockwavesRef.current[i];
              ctx.globalAlpha = wave.strength * 0.28;
              ctx.beginPath();
              ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // 7. Pointer gravity halo
          if (pointerRef.current.active && !reducedMotion) {
            ctx.globalAlpha = 0.08;
            ctx.strokeStyle = '#F4F5F8';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(
              pointerRef.current.x,
              pointerRef.current.y,
              pState.settings.fieldRadius * 0.45,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }

          ctx.globalAlpha = 1;
          scheduleNext();
        };

        wakeLoopRef.current = () => {
          if (!cancelled && !loopRunning && !propsRef.current.dimmed) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(render);
          }
        };

        rafId = requestAnimationFrame(render);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadState('error');
        }
      });

    return () => {
      cancelled = true;
      wakeLoopRef.current = null;
      cancelAnimationFrame(rafId);
      window.clearTimeout(frameTimerId);
      mediaQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div
      className="absolute inset-0 z-0 overflow-hidden bg-[#050507]"
      data-testid="splash-canvas-stage"
      data-canvas-status={loadState}
      data-logo-mode={mode}
      data-pointer-mode={pointerMode}
      data-particle-count={particleCount}
    >
      <canvas
        ref={canvasRef}
        aria-label={`Interactive halftone ${mode === 'orbital' ? 'Orbital Emblem' : 'Star Mark'} canvas. Move cursor to displace stars or click to send a shockwave.`}
        className="block h-full w-full cursor-crosshair touch-none"
      />
      {loadState === 'error' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-sm text-[#949BA8]">
            Unable to initialize brand logo assets. Please refresh the page.
          </p>
        </div>
      )}
    </div>
  );
}
