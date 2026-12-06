import {
  GAME_PROJECTS,
  WORKSHOP_TOOLS,
  type DossierEntry,
  type GameCategory,
  type GameProject,
  type ToolCategory,
  type WorkshopTool,
} from './portfolioData';

export function filterGamesByCategory(
  games: GameProject[],
  category: GameCategory
): GameProject[] {
  if (category === 'all') return games;
  return games.filter((g) => g.category === category);
}

export function filterToolsByCategory(
  tools: WorkshopTool[],
  category: ToolCategory
): WorkshopTool[] {
  if (category === 'all') return tools;
  return tools.filter((t) => t.category === category);
}

/**
 * Builds the complete navigable list of project and studio dossiers for the slide-over drawer.
 */
export function buildAllDossiers(): DossierEntry[] {
  const studioDossier: DossierEntry = {
    id: 'studio',
    section: 'Studio',
    title: 'Alcyone Industries',
    subtitle: 'η Tauri · Minneapolis / Chicago',
    summary:
      'An independent studio for intelligent software, browser-native 3D games, security engineering, and atmospheric electronic music.',
    stack: 'TypeScript · React · Three.js · Unreal Engine 5 · Rust · Python',
    highlights: [
      '71 pages & 63 live API routes powering PNTHR on-chain intelligence.',
      '47 playable games and prototypes indexed across 12 engines in Sage Arcade and Nu Light World.',
      '8 custom browser extensions, local AI cockpits, and developer tools built for speed.',
    ],
    architecture:
      'Every product is built with direct ownership from shader and audio synthesis up through edge APIs and security verification.',
    href: 'https://pnthr.xyz',
    ctaLabel: 'Visit PNTHR',
  };

  const pnthrDossier: DossierEntry = {
    id: 'pnthr',
    section: 'Flagship',
    title: 'PNTHR',
    subtitle: 'Multi-Chain On-Chain Intelligence · pnthr.xyz',
    summary:
      'An on-chain intelligence platform for retail traders across Base, Ethereum, Solana and BNB—pairing wallet forensics with Lucy AI verdict briefs and smart contract audits.',
    stack: 'Next.js · TypeScript · Wagmi + Reown · Neon Postgres · Upstash Redis · Electron',
    highlights: [
      '71 pages and interactive analysis tools spanning 66,000+ lines of TypeScript.',
      '63 live API routes indexing smart-money clusters, WalletDNA, Trend Desk, and Sports Desk.',
      '19 free School modules teaching on-chain forensics and contract safety.',
    ],
    architecture:
      'Edge-cached Next.js application backed by Neon Postgres, Upstash Redis rate-limiting and signal caching, multi-chain RPC pipelines, and Electron desktop packaging.',
    href: 'https://pnthr.xyz',
    ctaLabel: 'Open pnthr.xyz',
  };

  const noelDossier: DossierEntry = {
    id: 'noel',
    section: 'Interactive Film',
    title: 'Alcyone Noel — The Quiet Season',
    subtitle: 'Scroll-Driven 3D Winter Story · alcyone-noel.pages.dev',
    summary:
      'A nocturnal winter forest walked by scrolling. Warm glass bulbs, heirloom seasonal objects, and a reindeer in the half-light reveal themselves as scroll becomes the camera.',
    stack: 'Three.js · glTF · Scroll-Driven Camera',
    highlights: [
      'Six continuous narrative camera chapters mapped smoothly to vertical scroll progress.',
      'Atmospheric fog, restrained tungsten bulb illumination, and custom glTF silhouettes.',
    ],
    architecture:
      'Spline-interpolated Three.js camera rig synced to damped scroll velocity with GPU-friendly particle snowfall.',
    href: 'https://alcyone-noel.pages.dev/',
    ctaLabel: 'Walk Through It',
  };

  const gameDossiers: DossierEntry[] = GAME_PROJECTS.map((g) => ({
    id: g.id,
    section: 'Games',
    title: g.title,
    subtitle: g.subtitle,
    summary: g.summary,
    stack: g.stack,
    highlights: g.dossier.highlights,
    architecture: g.dossier.architecture,
    href: g.href,
    ctaLabel: g.ctaLabel,
  }));

  const toolDossiers: DossierEntry[] = WORKSHOP_TOOLS.map((t) => ({
    id: t.id,
    section: 'Workshop',
    title: t.name,
    subtitle: t.kind,
    summary: t.summary,
    stack: t.stack,
    highlights: t.dossier.highlights,
    architecture: t.dossier.architecture,
    href: t.href,
    ctaLabel: t.ctaLabel ?? 'View on GitHub',
  }));

  return [studioDossier, pnthrDossier, ...gameDossiers, noelDossier, ...toolDossiers];
}

export function findDossierById(
  dossiers: DossierEntry[],
  id: string
): DossierEntry | undefined {
  return dossiers.find((d) => d.id === id);
}

/**
 * Generates deterministic harmonic ring coordinates for each single's procedural
 * emblem artwork ("Artwork drawn by the site, one system per single").
 */
export function generateTrackGlyphRings(seed: number, ringCount = 5) {
  const rings: { r: number; dash: string; opacity: number; rotation: number }[] = [];
  for (let i = 0; i < ringCount; i++) {
    const n = ((seed * (i + 3) * 37) % 100) / 100;
    const r = 24 + i * 16;
    const seg = Math.round(6 + n * 18);
    const gap = Math.round(4 + (1 - n) * 14);
    rings.push({
      r,
      dash: `${seg} ${gap}`,
      opacity: Number((0.24 + ((i + seed) % 4) * 0.14).toFixed(2)),
      rotation: Math.round(((seed * 29 + i * 47) % 360)),
    });
  }
  return rings;
}
