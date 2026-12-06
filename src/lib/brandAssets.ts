export type LogoMode = 'orbital' | 'mark';
export type PointerFieldMode = 'repel' | 'attract' | 'orbit';
export type AppView = 'splash' | 'brand';

export interface BrandAssetInfo {
  id: LogoMode;
  name: string;
  shortLabel: string;
  subtitle: string;
  src: string;
  aspectRatio: number;
  width: number;
  height: number;
}

export const BRAND_ASSETS: Record<LogoMode, BrandAssetInfo> = {
  orbital: {
    id: 'orbital',
    name: 'Orbital Emblem',
    shortLabel: 'Orbital',
    subtitle: 'Celestial sphere, inclined halftone ring, and seven-star Pleiades core',
    src: '/assets/aistudio/c669f8f5-f8f7-44c1-a26f-8c2e8262a51c_429a7b4f.png',
    aspectRatio: 1536 / 1024,
    width: 1536,
    height: 1024,
  },
  mark: {
    id: 'mark',
    name: 'Star Mark',
    shortLabel: 'Mark',
    subtitle: 'Seven-star Pleiades halftone glyph centered on Alcyone',
    src: '/assets/aistudio/alcyone-mark_e1452243.png',
    aspectRatio: 504 / 401,
    width: 504,
    height: 401,
  },
};

export interface SplashSettings {
  dotScale: number;
  fieldRadius: number;
  shimmer: number;
  autoMorph: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_SPLASH_SETTINGS: SplashSettings = {
  dotScale: 1.0,
  fieldRadius: 155,
  shimmer: 0.55,
  autoMorph: false,
  soundEnabled: false,
};

export interface ConstellationStar {
  name: string;
  designation: string;
  position: string;
  note: string;
}

export const PLEIADES_STARS: ConstellationStar[] = [
  {
    name: 'Alcyone',
    designation: 'Eta Tauri',
    position: 'Center Anchor',
    note: 'Primary four-point focal star defining the core axis of both marks.',
  },
  {
    name: 'Atlas & Pleione',
    designation: '27 & 28 Tauri',
    position: 'Upper Crown',
    note: 'Twin upper stars establishing vertical cadence and symmetry.',
  },
  {
    name: 'Electra & Maia',
    designation: '17 & 20 Tauri',
    position: 'Lateral Wings',
    note: 'Outer horizon anchors extending the constellation silhouette.',
  },
  {
    name: 'Merope & Taygeta',
    designation: '23 & 19 Tauri',
    position: 'Lower Base',
    note: 'Grounding pair completing the hexagonal seven-star cluster.',
  },
];
