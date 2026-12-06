export type OrreryFinish = 'obsidian' | 'champagne' | 'cryo';
export type OrreryCameraPreset = 'hero' | 'polar' | 'edge';

export interface OrreryFinishConfig {
  id: OrreryFinish;
  label: string;
  swatch: string;
  coreColor: number;
  coreRoughness: number;
  coreMetalness: number;
  ringColor: number;
  ringRoughness: number;
  ringMetalness: number;
  gimbalColor: number;
  gimbalRoughness: number;
  gimbalMetalness: number;
  starCoreColor: number;
  starAccentColor: number;
  dustTintA: number;
  dustTintB: number;
}

export interface OrreryCameraPose {
  id: OrreryCameraPreset;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ExplodedOffsets {
  equatorialRingY: number;
  outerGimbalScale: number;
  crystalShellScale: number;
  starSpreadScale: number;
  spindleExtendY: number;
}

export interface PleiadesStar3D {
  name: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  isPrimary: boolean;
}

const FINISH_CONFIGS: Record<OrreryFinish, OrreryFinishConfig> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    swatch: '#1E2029',
    coreColor: 0x0c0e14,
    coreRoughness: 0.56,
    coreMetalness: 0.42,
    ringColor: 0xe8d5b0,
    ringRoughness: 0.2,
    ringMetalness: 0.95,
    gimbalColor: 0xc9d4e6,
    gimbalRoughness: 0.28,
    gimbalMetalness: 0.9,
    starCoreColor: 0xfff8e8,
    starAccentColor: 0xd8e6ff,
    dustTintA: 0xefe5cf,
    dustTintB: 0x9cb4db,
  },
  champagne: {
    id: 'champagne',
    label: 'Champagne',
    swatch: '#DFC79A',
    coreColor: 0x17130d,
    coreRoughness: 0.54,
    coreMetalness: 0.45,
    ringColor: 0xf4dfb4,
    ringRoughness: 0.16,
    ringMetalness: 0.96,
    gimbalColor: 0xc9ad7e,
    gimbalRoughness: 0.26,
    gimbalMetalness: 0.92,
    starCoreColor: 0xfff5db,
    starAccentColor: 0xf5dfb4,
    dustTintA: 0xf7e3b9,
    dustTintB: 0xd9b882,
  },
  cryo: {
    id: 'cryo',
    label: 'Lunar Glass',
    swatch: '#B9D0F5',
    coreColor: 0x0a101b,
    coreRoughness: 0.54,
    coreMetalness: 0.44,
    ringColor: 0xdce8ff,
    ringRoughness: 0.18,
    ringMetalness: 0.94,
    gimbalColor: 0x9db9e6,
    gimbalRoughness: 0.25,
    gimbalMetalness: 0.9,
    starCoreColor: 0xf2f7ff,
    starAccentColor: 0xa8cbff,
    dustTintA: 0xd8e8ff,
    dustTintB: 0x7ea2dc,
  },
};

const CAMERA_POSES: Record<OrreryCameraPreset, OrreryCameraPose> = {
  hero: {
    id: 'hero',
    label: 'Hero',
    position: [0.35, 1.55, 7.15],
    target: [0, 0.15, 0],
  },
  polar: {
    id: 'polar',
    label: 'Polar',
    position: [0.0, 6.4, 2.5],
    target: [0, 0.1, 0],
  },
  edge: {
    id: 'edge',
    label: 'Horizon',
    position: [6.2, 0.55, 3.2],
    target: [0, 0.15, 0],
  },
};

export function getOrreryFinishConfig(finish: OrreryFinish): OrreryFinishConfig {
  return FINISH_CONFIGS[finish];
}

export function getOrreryCameraPose(preset: OrreryCameraPreset): OrreryCameraPose {
  return CAMERA_POSES[preset];
}

export function computeExplodedLayerOffsets(explodeFactor: number): ExplodedOffsets {
  const clamped = Math.max(0, Math.min(1, explodeFactor));
  return {
    equatorialRingY: clamped * 0.58,
    outerGimbalScale: 1 + clamped * 0.22,
    crystalShellScale: 1 + clamped * 0.34,
    starSpreadScale: 1 + clamped * 0.55,
    spindleExtendY: clamped * 0.45,
  };
}

export function getPleiadesStars3D(): PleiadesStar3D[] {
  return [
    { name: 'Alcyone', x: 0.0, y: 0.02, z: 0.24, scale: 1.0, isPrimary: true },
    { name: 'Atlas', x: 0.64, y: 0.12, z: 0.12, scale: 0.54, isPrimary: false },
    { name: 'Pleione', x: 0.58, y: -0.44, z: -0.14, scale: 0.48, isPrimary: false },
    { name: 'Electra', x: -0.68, y: -0.22, z: 0.14, scale: 0.52, isPrimary: false },
    { name: 'Maia', x: -0.36, y: 0.46, z: -0.1, scale: 0.5, isPrimary: false },
    { name: 'Merope', x: -0.28, y: -0.58, z: 0.18, scale: 0.46, isPrimary: false },
    { name: 'Taygeta', x: 0.32, y: 0.58, z: 0.08, scale: 0.52, isPrimary: false },
  ];
}
