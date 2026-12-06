import type { LogoMode, PointerFieldMode } from './brandAssets';
import type { PairedParticleTarget } from './halftoneSampler';

export interface ParticleState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  r: number;
  g: number;
  b: number;
  target: PairedParticleTarget;
  /** Random inward scatter vector used during the intro assembly animation */
  introOffsetX: number;
  introOffsetY: number;
  introDelay: number;
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  age: number;
}

export interface SimulationInput {
  mode: LogoMode;
  pointerMode: PointerFieldMode;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  scalePx: number;
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  parallaxX: number;
  parallaxY: number;
  fieldRadius: number;
  introProgress: number;
  reducedMotion: boolean;
  shockwaves: Shockwave[];
}

export function clampSetting(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Smooth cubic-out progress curve for the splash screen arrival sequence.
 */
export function computeIntroProgress(
  elapsedMs: number,
  durationMs: number,
  autostart: boolean
): number {
  if (autostart || durationMs <= 0) return 1;
  const t = clampSetting(elapsedMs / durationMs, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Initializes live particle state from paired logo targets.
 */
export function createParticleStates(
  targets: PairedParticleTarget[],
  centerX: number,
  centerY: number,
  scalePx: number,
  autostart: boolean
): ParticleState[] {
  return targets.map((target, i) => {
    const angle = target.phase;
    const dist = (0.55 + ((i * 73) % 100) / 100) * scalePx * 1.45;
    const introOffsetX = Math.cos(angle) * dist;
    const introOffsetY = Math.sin(angle) * dist * 0.72;
    const radialNorm = Math.min(1, Math.hypot(target.ax, target.ay));
    const introDelay = radialNorm * 0.38;

    const restX = centerX + target.ax * scalePx;
    const restY = centerY + target.ay * scalePx;

    return {
      x: autostart ? restX : restX + introOffsetX,
      y: autostart ? restY : restY + introOffsetY,
      vx: 0,
      vy: 0,
      size: target.aSize,
      alpha: autostart ? target.aAlpha : 0,
      r: target.aR,
      g: target.aG,
      b: target.aB,
      target,
      introOffsetX,
      introOffsetY,
      introDelay,
    };
  });
}

/**
 * Advances shockwave rings and removes expired pulses.
 */
export function stepShockwaves(shockwaves: Shockwave[], dtSec: number): Shockwave[] {
  const next: Shockwave[] = [];
  for (const wave of shockwaves) {
    const age = wave.age + dtSec;
    const radius = wave.radius + dtSec * 520;
    const life = 1 - radius / wave.maxRadius;
    if (life > 0.02) {
      next.push({
        ...wave,
        age,
        radius,
        strength: life,
      });
    }
  }
  return next;
}

/**
 * Advances particle positions, spring forces, morph interpolation, pointer fields,
 * and shockwave displacements in-place for high-frame-rate rendering.
 */
export function stepParticles(
  particles: ParticleState[],
  dtSec: number,
  input: SimulationInput
): void {
  const dt = Math.min(dtSec, 0.05);
  const spring = input.reducedMotion ? 22 : 12.5;
  const damping = input.reducedMotion ? 0.65 : Math.pow(0.004, dt);
  const isOrbital = input.mode === 'orbital';
  const radiusSq = input.fieldRadius * input.fieldRadius;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const t = p.target;

    const txNorm = isOrbital ? t.ax : t.bx;
    const tyNorm = isOrbital ? t.ay : t.by;
    const tz = isOrbital ? t.az : t.bz;
    const tSize = isOrbital ? t.aSize : t.bSize;
    const tAlpha = isOrbital ? t.aAlpha : t.bAlpha;
    const tR = isOrbital ? t.aR : t.bR;
    const tG = isOrbital ? t.aG : t.bG;
    const tB = isOrbital ? t.aB : t.bB;

    // Local intro assembly progress staggered outward from the central star
    const localIntro = clampSetting(
      (input.introProgress - p.introDelay) / (1 - p.introDelay),
      0,
      1
    );
    const introEase = 1 - Math.pow(1 - localIntro, 3);
    const introRemain = 1 - introEase;

    // Subtle 3D parallax based on dot depth
    const parallaxScale = input.reducedMotion ? 0 : 18 + tz * 14;
    const goalX =
      input.centerX +
      txNorm * input.scalePx +
      input.parallaxX * parallaxScale +
      p.introOffsetX * introRemain;
    const goalY =
      input.centerY +
      tyNorm * input.scalePx +
      input.parallaxY * parallaxScale +
      p.introOffsetY * introRemain;

    // Spring pull toward target logo coordinate
    const ax = (goalX - p.x) * spring;
    const ay = (goalY - p.y) * spring;

    p.vx = (p.vx + ax * dt) * damping;
    p.vy = (p.vy + ay * dt) * damping;

    // Interactive pointer gravity field
    if (input.pointerActive && !input.reducedMotion && input.fieldRadius > 10) {
      const dx = p.x - input.pointerX;
      const dy = p.y - input.pointerY;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1 && d2 < radiusSq) {
        const dist = Math.sqrt(d2);
        const falloff = 1 - dist / input.fieldRadius;
        const force = falloff * falloff * 1450 * dt;
        const nx = dx / dist;
        const ny = dy / dist;

        if (input.pointerMode === 'repel') {
          p.vx += nx * force;
          p.vy += ny * force;
        } else if (input.pointerMode === 'attract') {
          p.vx -= nx * force * 0.72;
          p.vy -= ny * force * 0.72;
        } else {
          // Orbit: tangential swirl + gentle radial balance
          p.vx += (-ny * force * 0.95) - nx * force * 0.2;
          p.vy += (nx * force * 0.95) - ny * force * 0.2;
        }
      }
    }

    // Expanding shockwave click ripples
    if (!input.reducedMotion && input.shockwaves.length > 0) {
      for (let w = 0; w < input.shockwaves.length; w++) {
        const wave = input.shockwaves[w];
        const dx = p.x - wave.x;
        const dy = p.y - wave.y;
        const dist = Math.hypot(dx, dy);
        const band = Math.abs(dist - wave.radius);
        if (band < 46 && dist > 1) {
          const waveFactor = (1 - band / 46) * wave.strength * 980 * dt;
          p.vx += (dx / dist) * waveFactor;
          p.vy += (dy / dist) * waveFactor;
        }
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Smooth visual interpolation of dot size, alpha, and color tint
    const lerpRate = Math.min(1, dt * 6.5);
    p.size += (tSize - p.size) * lerpRate;
    p.alpha += (tAlpha * introEase - p.alpha) * lerpRate;
    p.r += (tR - p.r) * lerpRate;
    p.g += (tG - p.g) * lerpRate;
    p.b += (tB - p.b) * lerpRate;
  }
}
