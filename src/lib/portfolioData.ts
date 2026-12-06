export type GameCategory = 'all' | 'browser' | 'engine' | 'portal';
export type ToolCategory = 'all' | 'extension' | 'app' | 'opensource';

export interface PnthrModule {
  id: string;
  name: string;
  summary: string;
  headline: string;
  metricLabel: string;
  metricValue: string;
  chains: string[];
  signals: { label: string; value: string; delta: string }[];
}

export interface GameProject {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<GameCategory, 'all'>;
  summary: string;
  philosophy: string;
  stack: string;
  href?: string;
  ctaLabel: string;
  accent: string;
  motif: 'cathedral' | 'sakura' | 'island' | 'closet' | 'gothic' | 'arena' | 'cabinet' | 'portal';
  dossier: {
    role: string;
    highlights: string[];
    architecture: string;
  };
}

export interface NoelFrame {
  id: string;
  index: string;
  title: string;
  caption: string;
  cameraZ: string;
  warmth: number;
}

export interface WorkshopTool {
  id: string;
  monogram: string;
  name: string;
  kind: string;
  category: Exclude<ToolCategory, 'all'>;
  summary: string;
  stack: string;
  href?: string;
  ctaLabel?: string;
  dossier: {
    highlights: string[];
    architecture: string;
  };
}

export interface MusicTrack {
  id: string;
  index: string;
  title: string;
  duration: string;
  bpm: number;
  rootHz: number;
  spotifyUrl: string;
  palette: [string, string];
  seed: number;
}

export interface DossierEntry {
  id: string;
  section: string;
  title: string;
  subtitle: string;
  summary: string;
  stack: string;
  highlights: string[];
  architecture: string;
  href?: string;
  ctaLabel?: string;
}

export interface PleiadesPortal {
  star: string;
  label: string;
  detail: string;
  href: string;
  x: number;
  y: number;
  primary?: boolean;
}

export const STUDIO_METRICS = [
  { value: '71', label: 'Pages in PNTHR' },
  { value: '47', label: 'Games in the arcade' },
  { value: '63', label: 'Live API routes' },
  { value: '8', label: 'Apps, tools & extensions' },
];

export const PNTHR_METRICS = [
  { value: '71', label: 'Pages & tools' },
  { value: '63', label: 'Live API routes' },
  { value: '66k', label: 'Lines of TypeScript' },
  { value: '19', label: 'Free School modules' },
];

export const PNTHR_MODULES: PnthrModule[] = [
  {
    id: 'radar',
    name: 'The Radar',
    headline: 'Cross-chain smart-money flow tracker',
    summary:
      'Paste a wallet, coin or collection. PNTHR follows the trail it left across Base, Ethereum, Solana and BNB in real time.',
    metricLabel: 'Chains Indexed',
    metricValue: '4 Networks',
    chains: ['Base', 'Ethereum', 'Solana', 'BNB'],
    signals: [
      { label: 'Accumulation Cluster', value: '14 wallets', delta: '+18.4% 24h' },
      { label: 'Fresh Inflow Velocity', value: '$1.42M', delta: 'High conviction' },
      { label: 'Exit Pressure', value: 'Low', delta: '2.1% supply' },
    ],
  },
  {
    id: 'walletdna',
    name: 'WalletDNA',
    headline: 'Behavioral fingerprinting for on-chain actors',
    summary:
      'Profiles entry timing, hold discipline, counter-party links and realized win rates so you know whether a wallet leads or follows.',
    metricLabel: 'Profile Dimensions',
    metricValue: '28 Signals',
    chains: ['Base', 'Ethereum', 'Solana'],
    signals: [
      { label: 'Early Entry Percentile', value: 'Top 4%', delta: '30d verified' },
      { label: 'Median Hold Window', value: '9.4 days', delta: 'Swing profile' },
      { label: 'Cluster Links', value: '6 funding hops', delta: 'Mapped' },
    ],
  },
  {
    id: 'lucy',
    name: 'Lucy AI',
    headline: 'An AI co-pilot that answers in verdicts, not threads',
    summary:
      'Synthesizes liquidity depth, holder distribution, contract risk and wallet overlaps into a direct, verifiable brief.',
    metricLabel: 'Response Mode',
    metricValue: 'Verdict Brief',
    chains: ['Multi-Chain'],
    signals: [
      { label: 'Liquidity Concentration', value: 'Locked 94%', delta: 'Clean LP' },
      { label: 'Top-10 Non-CEX Share', value: '11.8%', delta: 'Distributed' },
      { label: 'Verdict Confidence', value: 'High', delta: '14 checks passed' },
    ],
  },
  {
    id: 'sports',
    name: 'Sports Desk',
    headline: 'Quantitative odds & market line telemetry',
    summary:
      'Tracks sharp line movement, bookmaker divergence and prediction-market pricing alongside live matchup context.',
    metricLabel: 'Market Feeds',
    metricValue: 'Live Sync',
    chains: ['Polymarket', 'Global Books'],
    signals: [
      { label: 'Line Drift Alert', value: '+3.5 pts', delta: 'Sharp side' },
      { label: 'Implied Edge', value: '4.8%', delta: 'Verified spread' },
      { label: 'Tracked Slates', value: '6 leagues', delta: 'Real time' },
    ],
  },
  {
    id: 'school',
    name: 'School',
    headline: '19 free modules on reading markets and contracts',
    summary:
      'Structured interactive curriculum demystifying wallet forensics, liquidity pools, risk management and security hygiene.',
    metricLabel: 'Curriculum',
    metricValue: '19 Modules',
    chains: ['Open Access'],
    signals: [
      { label: 'Track 01', value: 'On-Chain Forensics', delta: '6 lessons' },
      { label: 'Track 02', value: 'Risk & Execution', delta: '7 lessons' },
      { label: 'Track 03', value: 'Contract Safety', delta: '6 lessons' },
    ],
  },
  {
    id: 'trend',
    name: 'Trend Desk',
    headline: 'Narrative rotation & social-to-chain momentum',
    summary:
      'Surfaces emerging sector rotations before mainstream feeds catch up by pairing volume acceleration with unique buyer counts.',
    metricLabel: 'Rotation Window',
    metricValue: '15m – 7d',
    chains: ['Base', 'Solana', 'Ethereum'],
    signals: [
      { label: 'Unique Buyer Surge', value: '3.4× baseline', delta: 'Accelerating' },
      { label: 'Sector Lead', value: 'AI Infrastructure', delta: '48h trend' },
      { label: 'Wash Filter', value: 'Active', delta: 'Clean volume' },
    ],
  },
  {
    id: 'audit',
    name: 'PNTHR Audit',
    headline: 'Automated & manual smart contract verification',
    summary:
      'Inspects mint authorities, proxy upgrade paths, honeypot traps and privilege escalations before capital touches a contract.',
    metricLabel: 'Audit Surface',
    metricValue: 'EVM & SVM',
    chains: ['Base', 'Ethereum', 'Solana', 'BNB'],
    signals: [
      { label: 'Ownership State', value: 'Renounced', delta: 'Verified' },
      { label: 'Hidden Fee Checks', value: '0% / 0%', delta: 'Simulated swap' },
      { label: 'Upgradeability', value: 'Immutable', delta: 'No proxy' },
    ],
  },
];

export const GAME_PROJECTS: GameProject[] = [
  {
    id: 'nu-light',
    title: 'NU LIGHT',
    subtitle: 'Browser arena shooter · 4v4 Tactical',
    category: 'browser',
    summary:
      'A cel-shaded 4v4 shooter that runs in a browser tab: eleven operators with their own abilities, Search & Destroy with a full buy economy, and peer-to-peer online play.',
    philosophy: 'The browser is the distribution channel, not a compromise.',
    stack: 'Three.js · WebGL · WebRTC · Blender',
    href: 'https://nulight-7xg.pages.dev/',
    ctaLabel: 'Play NU LIGHT',
    accent: '#EFE5CF',
    motif: 'cathedral',
    dossier: {
      role: 'Engine, Netcode, Character Pipeline & Shaders',
      highlights: [
        '11 playable cel-shaded operators with distinct tactical abilities and viewmodels.',
        'Full Search & Destroy loop with round buy economy, spike plant/defuse, and custom bot AI.',
        'Peer-to-peer WebRTC multiplayer built from scratch without install friction.',
      ],
      architecture:
        'Custom Three.js rendering pipeline with quantized cel-shading, Blender rig export workflow, authoritative P2P match state synchronization, and deterministic combat tick loop.',
    },
  },
  {
    id: 'frostline',
    title: 'Frostline (17+)',
    subtitle: 'Browser battle royale · v1.3 · Sakura Isle',
    category: 'browser',
    summary:
      'A black, white and hot-pink manga cel battle royale on Sakura Isle: 14 operators, 22 weapons including the VIGIL Ink Katana, 78 neural voices, Solo/Duos/Resurgence + Firing Range, and cloud save.',
    philosophy: 'Rated 17+ for mature content.',
    stack: 'Three.js · Vite · Cloudflare Durable Objects · Supabase',
    href: 'https://frostline.aoxmetatron.workers.dev/',
    ctaLabel: 'Play Frostline',
    accent: '#F4B4CE',
    motif: 'sakura',
    dossier: {
      role: 'Full-Stack Game Architecture & Manga Visual Direction',
      highlights: [
        '14 stylized operators, 22 weapons (including VIGIL Ink Katana), and 78 synthesized neural voice lines.',
        'Obsidian-Glass lobby with Daily Contracts, Solo/Duos/Resurgence modes, and interactive Firing Range.',
        'Low-latency edge matchmaking backed by Cloudflare Durable Objects and OAuth/Reown cloud persistence.',
      ],
      architecture:
        'Vite + Three.js ink-outline post-processing, real-time Durable Objects room authority, and Supabase progression sync.',
    },
  },
  {
    id: 'pirates-glory',
    title: 'Pirates Glory',
    subtitle: '3D pirate extraction survival · Isla Fortuna',
    category: 'browser',
    summary:
      'Explore the 3D volcanic pirate archipelago of Isla Fortuna. Plunder crates, survive the Dead Tide under warding lanterns, light all five signal beacons, defeat the Stalker, and extract alive with your First Mate.',
    philosophy: 'Five chapters of island survival, stealth, and co-op extraction.',
    stack: 'Three.js · React 19 · TypeScript · Gemini AI · Firebase',
    href: 'https://github.com/metathesage/Pirates-Glory',
    ctaLabel: 'View on GitHub',
    accent: '#E8CFA6',
    motif: 'island',
    dossier: {
      role: '3D World Design, Stealth AI & Extraction Loop',
      highlights: [
        'Dynamic Dead Tide cycle balancing lantern safety radii against high-value plunder runs.',
        'Five sequential signal beacons culminating in a Stalker encounter and boat extraction.',
        'AI-driven First Mate companion cues and persistent captain progression.',
      ],
      architecture:
        'React 19 HUD layered cleanly over a decoupled Three.js island engine with spatial audio and Firestore run persistence.',
    },
  },
  {
    id: 'dont-wake-timmy',
    title: "Don't Wake Timmy",
    subtitle: '3D reverse-horror stealth comedy',
    category: 'browser',
    summary:
      "Play as Barnaby, a towering cel-shaded closet monster sneaking across themed kids' rooms to hit your nightly sock quota while dodging Timmy, Mom, and sweeping flashlight cones.",
    philosophy: 'Bounties, plushie disguise poses, duck decoys, and unlockable skins.',
    stack: 'Three.js · React 19 · TypeScript · Gemini AI · Express',
    href: 'https://github.com/metathesage/DONTWAKETIMMY',
    ctaLabel: 'View on GitHub',
    accent: '#D8E4FF',
    motif: 'closet',
    dossier: {
      role: 'Gameplay Systems, Stealth Sightlines & Character Art',
      highlights: [
        'Freeze-frame plushie disguise mechanic and tossable rubber-duck sound decoys.',
        'Dynamic flashlight cone detection with escalating bedroom patrol patterns.',
        'Nightly bounty contracts and unlockable monster cosmetics.',
      ],
      architecture:
        'Modular Three.js stealth vision raycasting paired with Express backend services and expressive cel shaders.',
    },
  },
  {
    id: 'nyx-contingency',
    title: 'NYX: Contingency',
    subtitle: 'Epic AI MegaJam 2026 · Unreal Engine 5.9',
    category: 'engine',
    summary:
      "A gothic action game in Unreal Engine 5.9, shipped to the browser through WebAssembly and WebGPU inside the jam's 500 MB limit.",
    philosophy: 'A hard size cap is a design constraint, not a footnote.',
    stack: 'Unreal Engine 5.9 · WebGPU · WebAssembly',
    href: 'https://itch.io/jam/2026-epic-ai-megajam',
    ctaLabel: 'See the Jam',
    accent: '#D5DCF0',
    motif: 'gothic',
    dossier: {
      role: 'UE5 Engineering, Asset Compression & WebGPU Delivery',
      highlights: [
        'Full Unreal Engine 5.9 gothic combat vertical slice running natively in browser WebGPU.',
        'Aggressive texture streaming, shader stripping, and LOD budgets meeting the 500 MB jam cap.',
      ],
      architecture:
        'Custom UE5 WebAssembly packaging pipeline tuned for progressive asset hydration and atmospheric dark lighting.',
    },
  },
  {
    id: 'noir-last-stand',
    title: 'NOIR: Last Stand',
    subtitle: 'Browser horde survivor · 9 Biomes',
    category: 'browser',
    summary:
      'An operative holds a shrinking arena against an endless skeleton horde, drafting weapons, augments and greed modifiers between waves across nine biomes.',
    philosophy: 'Every system tested headless before it is seen.',
    stack: 'Three.js · JavaScript · Headless Sim',
    ctaLabel: 'Case Study',
    accent: '#E2E4EC',
    motif: 'arena',
    dossier: {
      role: 'Combat Economy, Wave Director & Automated Simulation',
      highlights: [
        'Shrinking arena geometry forcing constant tactical repositioning and risk-reward greed picks.',
        '9 distinct biomes with deterministic headless balance testing across thousands of simulated runs.',
      ],
      architecture:
        'Decoupled pure-JS combat engine runnable in Node for balance telemetry before binding to Three.js instanced meshes.',
    },
  },
  {
    id: 'sage-arcade',
    title: 'Sage Arcade',
    subtitle: 'Every game, one cabinet · 47 Projects',
    category: 'portal',
    summary:
      'Forty-seven projects across web, Unreal, Unity and Rust in one art-deco cabinet, with real screenshots and honest scorecards.',
    philosophy: 'A catalog becomes a narrative when every entry is real.',
    stack: 'Python · JavaScript · Art-Deco UI',
    href: 'https://sage-arcade.pages.dev/',
    ctaLabel: 'Open Arcade',
    accent: '#EFE5CF',
    motif: 'cabinet',
    dossier: {
      role: 'Curated Archive, Build Indexing & Cabinet Design',
      highlights: [
        'Indexes 47 real playable builds and prototypes with authentic capture plates and build metadata.',
        'Art-deco interactive cabinet navigation with engine and completion status filtering.',
      ],
      architecture:
        'Automated Python metadata harvester compiling static catalog manifests for instant edge browsing.',
    },
  },
  {
    id: 'nu-light-world',
    title: 'Nu Light World',
    subtitle: 'Complete universe portal · 12 Engines',
    category: 'portal',
    summary:
      'The master showcase indexing 47 projects across 12 engines—Web, UE5, Unity, Rust, Python, Blender & AI pipelines—with live filters and pipeline breakdowns.',
    philosophy: 'One house, one forge across every engine.',
    stack: 'HTML · Tailwind · JavaScript · Cloudflare Pages',
    href: 'https://nulight-world.pages.dev/',
    ctaLabel: 'Explore Universe',
    accent: '#D8E4FF',
    motif: 'portal',
    dossier: {
      role: 'Universe Architecture & Cross-Engine Showcase',
      highlights: [
        'Unified taxonomy spanning 12 engines and creative toolchains under one navigable portal.',
        'Deep pipeline breakdowns connecting Blender rigs, AI agents, and live browser runtimes.',
      ],
      architecture:
        'Zero-bloat static edge deployment on Cloudflare Pages with instant client-side facet filtering.',
    },
  },
];

export const NOEL_FRAMES: NoelFrame[] = [
  {
    id: 'noel-01',
    index: '01',
    title: 'The Quiet Season',
    caption: 'A dark pine clearing opens beneath winter stillness. Scroll becomes the lens.',
    cameraZ: 'z = 0.0 m',
    warmth: 0.25,
  },
  {
    id: 'noel-02',
    index: '02',
    title: 'It begins with silence.',
    caption: 'Drifting snow particles catch low moonlight as the forest canopy narrows around the path.',
    cameraZ: 'z = -14.2 m',
    warmth: 0.35,
  },
  {
    id: 'noel-03',
    index: '03',
    title: 'Light, held back.',
    caption: 'A single strand of warm tungsten glass bulbs glows softly across the snowline.',
    cameraZ: 'z = -28.6 m',
    warmth: 0.85,
  },
  {
    id: 'noel-04',
    index: '04',
    title: 'The kept things.',
    caption: 'Small heirloom ornaments and winter artifacts rest along the clearing trail.',
    cameraZ: 'z = -43.0 m',
    warmth: 0.72,
  },
  {
    id: 'noel-05',
    index: '05',
    title: 'A visitor in grey.',
    caption: 'A reindeer pauses in the half-light between silhouettes of silver birch and pine.',
    cameraZ: 'z = -59.4 m',
    warmth: 0.52,
  },
  {
    id: 'noel-06',
    index: '06',
    title: 'Carry the quiet.',
    caption: 'The camera ascends toward the winter sky—seven stars shining over the treeline.',
    cameraZ: 'z = -74.0 m',
    warmth: 0.45,
  },
];

export const WORKSHOP_TOOLS: WorkshopTool[] = [
  {
    id: 'grok-companion',
    monogram: 'G',
    name: 'Grok Companion',
    kind: 'Edge extension',
    category: 'extension',
    summary:
      'Grok in the browser sidebar. It reads the page you are on, streams replies and lets you pick the model.',
    stack: 'Manifest V3 · Side Panel · Streaming',
    dossier: {
      highlights: [
        'Context-aware page DOM extraction piped directly into streaming sidebar threads.',
        'Fast model switching without leaving the active tab.',
      ],
      architecture: 'Chrome/Edge Manifest V3 service worker with native Side Panel API and SSE streaming.',
    },
  },
  {
    id: 'media-link-revealer',
    monogram: 'M',
    name: 'Media & Link Revealer',
    kind: 'Browser extension',
    category: 'extension',
    summary:
      'Reveals hidden media and links on any page and lists every outbound link and media file it loads.',
    stack: 'Manifest V3 · Content Scripts',
    dossier: {
      highlights: [
        'Surfaces buried video, audio, image, and outbound network assets in a structured inspector.',
        'One-click filtering by MIME type and origin domain.',
      ],
      architecture: 'Lightweight Manifest V3 content script + network observer with zero external telemetry.',
    },
  },
  {
    id: 'zoneone',
    monogram: 'Z',
    name: 'ZoneOne',
    kind: 'Desktop AI cockpit',
    category: 'app',
    summary:
      'Routes tasks between several local language models and streams system telemetry, with no cloud dependency.',
    stack: 'Python · WebSockets · Ollama',
    dossier: {
      highlights: [
        'Dynamic task routing across local Ollama models by latency and capability.',
        'Real-time GPU/VRAM and token-throughput streaming over local WebSockets.',
      ],
      architecture: 'Python async orchestration server paired with a low-latency local browser cockpit.',
    },
  },
  {
    id: 'sageview',
    monogram: 'S',
    name: 'SageView',
    kind: 'Desktop app',
    category: 'app',
    summary:
      'A fast viewer for glTF, VRM and FBX: skeletons, animation, normals, textures and bounds.',
    stack: 'Tauri 2 · Rust · Three.js',
    dossier: {
      highlights: [
        'Instant drag-and-drop inspection of glTF, VRM, and FBX assets with bone hierarchy overlays.',
        'Wireframe, normal-map, bounding-box, and animation clip scrubbing.',
      ],
      architecture: 'Rust/Tauri 2 native shell with hardware-accelerated Three.js inspection viewport.',
    },
  },
  {
    id: 'wp-bounty',
    monogram: 'W',
    name: 'WP-Bounty',
    kind: 'Security research',
    category: 'app',
    summary:
      'Differential audits of WordPress plugin releases for missing nonce checks, open REST routes and injection paths, triaged for responsible disclosure.',
    stack: 'Python · Docker · PHP',
    dossier: {
      highlights: [
        'Automated diffing across plugin version releases to flag newly introduced capability or nonce gaps.',
        'Isolated Docker reproduction harnesses for clean responsible-disclosure writeups.',
      ],
      architecture: 'Python static/AST triage pipeline with containerized WordPress sandbox verification.',
    },
  },
  {
    id: 'card-prodigy',
    monogram: 'C',
    name: 'Card Prodigy',
    kind: 'Web app',
    category: 'app',
    summary:
      'Trading-card analytics: prices, trends, portfolios and insights for Pokémon and other TCGs.',
    stack: 'React · TypeScript · TCG APIs',
    dossier: {
      highlights: [
        'Real-time graded and raw market valuations with multi-set portfolio tracking.',
        'Price-velocity trend alerts for collectors and sellers.',
      ],
      architecture: 'React + TypeScript SPA aggregating historical TCG pricing feeds into fast local indices.',
    },
  },
  {
    id: 'marble-fi',
    monogram: 'F',
    name: 'Marble.fi',
    kind: 'Web3 portfolio',
    category: 'app',
    summary:
      'A black-marble wallet portfolio in 3D, with wallet connection and live on-chain balances.',
    stack: 'React · React Three Fiber · Wagmi',
    dossier: {
      highlights: [
        'Sculptural dark-marble 3D asset presentation reacting to live wallet holdings.',
        'Seamless EVM wallet connection via Wagmi.',
      ],
      architecture: 'React Three Fiber PBR marble shaders synced with live Wagmi RPC balance queries.',
    },
  },
  {
    id: 'veloce',
    monogram: 'V',
    name: 'Veloce',
    kind: 'Desktop tool',
    category: 'app',
    summary: 'A one-click video downloader with a local web interface over yt-dlp.',
    stack: 'Python · yt-dlp',
    dossier: {
      highlights: [
        'Clean local web front-end wrapping yt-dlp format selection, playlists, and audio extraction.',
        'Zero cloud processing—runs strictly on your machine.',
      ],
      architecture: 'Lightweight Python HTTP server managing yt-dlp subprocess queues with progress streaming.',
    },
  },
  {
    id: 'lunar-lodge',
    monogram: 'L',
    name: 'Lunar Lodge Records',
    kind: 'Live WebGL experience · Music label',
    category: 'opensource',
    summary:
      'A midnight 3D record label world for Trey Michaels & roster: candle rituals, mercury waveforms, 3D relics and SVG ink guestbook.',
    stack: 'Three.js · WebGL · Cloudflare Workers',
    href: 'https://lunar-lodge-records.aoxmetatron.workers.dev/',
    ctaLabel: 'Enter the Lodge',
    dossier: {
      highlights: [
        'Interactive midnight 3D lodge with candlelit relic inspection and reactive mercury waveforms.',
        'Custom SVG ink guestbook hosted on Cloudflare Workers.',
      ],
      architecture: 'Custom Three.js atmospheric shaders combined with edge-persisted SVG visitor strokes.',
    },
  },
  {
    id: 'constitutional-security',
    monogram: 'CS',
    name: 'constitutional-security',
    kind: 'GitHub · Python',
    category: 'opensource',
    summary:
      'Security research & constitutional verification framework for auditing software against explicit invariants.',
    stack: 'Python · Security Invariants',
    href: 'https://github.com/metathesage/constitutional-security',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Encodes security boundaries as machine-checkable constitutional invariants.',
        'Reproducible audit reports designed for continuous security engineering.',
      ],
      architecture: 'Python verification engine validating AST, API routes, and policy rules against explicit specs.',
    },
  },
  {
    id: 'rea',
    monogram: 'R',
    name: 'rea',
    kind: 'GitHub · Reverse Engineering',
    category: 'opensource',
    summary:
      'Reverse engineer anything with agents—from live application behavior down to native binaries.',
    stack: 'Agents · Reverse Engineering · Native',
    href: 'https://github.com/metathesage/rea',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Bridges dynamic runtime tracing with static disassembly under structured agent loops.',
        'Built for disciplined protocol and binary analysis.',
      ],
      architecture: 'Agent tool harness integrating disassemblers, runtime hooks, and structured knowledge graphs.',
    },
  },
  {
    id: 'blender-skills',
    monogram: 'B',
    name: 'blender-skills',
    kind: 'GitHub · Blender 5.2',
    category: 'opensource',
    summary:
      'Production Blender 5.2 modeling, UVs, PBR baking, rigging, animation, and QA workflows packaged as agent skills.',
    stack: 'Blender 5.2 · Python · PBR Pipeline',
    href: 'https://github.com/metathesage/blender-skills',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Codifies end-to-end game-ready 3D asset QA: clean topology, UV packing, PBR bakes, and rig checks.',
        'Directly powers Alcyone browser and UE5 character pipelines.',
      ],
      architecture: 'Modular Blender Python scripts structured as repeatable skill modules for AI-assisted 3D production.',
    },
  },
  {
    id: 'simul',
    monogram: 'SI',
    name: 'simul',
    kind: 'GitHub · 3D & Engines',
    category: 'opensource',
    summary:
      'Agent toolkit connecting AI agents to Unreal Engine 5, Blender, Isaac Sim, and OpenUSD via MCP.',
    stack: 'MCP · UE5 · Blender · OpenUSD',
    href: 'https://github.com/metathesage/simul',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Unified Model Context Protocol bridge spanning four industry 3D runtimes.',
        'Allows programmatic scene inspection, lighting adjustments, and asset validation.',
      ],
      architecture: 'MCP server adapters speaking native Python/IPC bridges to UE5, Blender, Isaac Sim, and USD.',
    },
  },
  {
    id: 'decomp-wtf',
    monogram: 'D',
    name: 'decomp.wtf',
    kind: 'GitHub · Systems',
    category: 'opensource',
    summary:
      'Local AI-assisted decompilation workflow turning owned binaries into byte-matching C.',
    stack: 'C · Decompilation · Local AI',
    href: 'https://github.com/metathesage/decomp.wtf',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Iterative local compiler-diff loop verifying generated C against target assembly byte-for-byte.',
        'Zero external cloud code upload required.',
      ],
      architecture: 'Local LLM feedback runner integrated with objdump/assembler diff scoring.',
    },
  },
  {
    id: 'd2-research',
    monogram: 'D2',
    name: 'd2-research',
    kind: 'GitHub · Protocol Study',
    category: 'opensource',
    summary:
      'Technical research report on Destiny 2 build 86657: native systems, network protocols, and security engineering.',
    stack: 'Protocol Analysis · Native Systems',
    href: 'https://github.com/metathesage/d2-research',
    ctaLabel: 'Repo',
    dossier: {
      highlights: [
        'Deep systems documentation of network packet framing, client architecture, and integrity boundaries.',
      ],
      architecture: 'Structured engineering monograph published openly on GitHub.',
    },
  },
  {
    id: 'skip-me',
    monogram: 'SK',
    name: 'Skip Me If You Can',
    kind: 'Game Jam · Phaser 4',
    category: 'opensource',
    summary:
      'Hold to charge SKIP, release to parry, and escape an aggressive tutorial that refuses to let you go.',
    stack: 'Phaser 4 · TypeScript · Game Jam',
    href: 'https://github.com/metathesage',
    ctaLabel: 'GitHub',
    dossier: {
      highlights: [
        'Meta-UI parry combat built around charging and timing the SKIP button against intrusive tutorial prompts.',
      ],
      architecture: 'Phaser 4 arcade loop with crisp hitstop frames and responsive input buffering.',
    },
  },
];

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'alone-again',
    index: '01',
    title: 'Alone Again',
    duration: '0:30',
    bpm: 128,
    rootHz: 220.0,
    spotifyUrl: 'https://open.spotify.com/album/4cTvmli6ZZQ1ijJpk9TEMK',
    palette: ['#EFE5CF', '#8A9BB8'],
    seed: 11,
  },
  {
    id: 'lamborghini-dreams',
    index: '02',
    title: 'Lamborghini Dreams',
    duration: '0:30',
    bpm: 132,
    rootHz: 246.94,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#E6D5B8', '#6B7E9E'],
    seed: 23,
  },
  {
    id: 'glowing-chakras',
    index: '03',
    title: 'Glowing Chakras',
    duration: '0:30',
    bpm: 118,
    rootHz: 196.0,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#D8E4FF', '#B8A88A'],
    seed: 37,
  },
  {
    id: 'altered-perception',
    index: '04',
    title: 'Altered Perception',
    duration: '0:30',
    bpm: 124,
    rootHz: 174.61,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#CFD9EB', '#9A8E7A'],
    seed: 41,
  },
  {
    id: 'be-like-water',
    index: '05',
    title: 'Be (like) Water',
    duration: '0:30',
    bpm: 112,
    rootHz: 261.63,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#D2E3F8', '#7D92B0'],
    seed: 53,
  },
  {
    id: 'dreams-we-share',
    index: '06',
    title: 'Dreams We Share',
    duration: '0:30',
    bpm: 126,
    rootHz: 233.08,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#F2E8D5', '#8C97AC'],
    seed: 67,
  },
  {
    id: 'ambitions',
    index: '07',
    title: 'Ambitions',
    duration: '0:30',
    bpm: 134,
    rootHz: 207.65,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#E8DEC9', '#758299'],
    seed: 79,
  },
  {
    id: 'quartz',
    index: '08',
    title: 'Quartz',
    duration: '0:30',
    bpm: 122,
    rootHz: 293.66,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#E4EEFF', '#A9B7D0'],
    seed: 89,
  },
  {
    id: 'remedies',
    index: '09',
    title: 'Remedies',
    duration: '0:30',
    bpm: 116,
    rootHz: 185.0,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#EFE0C6', '#8391A8'],
    seed: 101,
  },
  {
    id: 'encoded',
    index: '10',
    title: 'encoded',
    duration: '0:30',
    bpm: 130,
    rootHz: 220.0,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#D5E1F5', '#96A4BC'],
    seed: 113,
  },
  {
    id: 'cycles',
    index: '11',
    title: 'Cycles',
    duration: '0:30',
    bpm: 120,
    rootHz: 246.94,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#F0E4CE', '#7B889E'],
    seed: 127,
  },
  {
    id: '11-11',
    index: '12',
    title: '11:11',
    duration: '0:30',
    bpm: 111,
    rootHz: 261.63,
    spotifyUrl: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    palette: ['#F7EEDB', '#C4D4F0'],
    seed: 139,
  },
];

export const ARTIST_METRICS = [
  { value: '1.2M+', label: 'Plays across platforms' },
  { value: '2008', label: 'The @treymichaels handle' },
  { value: '33', label: 'Tracks on DIGITAL DREAMS' },
  { value: '1M+', label: 'Plays of “Alone Again”' },
];

export const ARTIST_CREDITS = [
  'Ricky Hil (Rich Hil)',
  'Don Cannon',
  'Hoodie Allen',
  'XV',
  'Ro Ransom',
  'Rickie Jacobs',
  'Kenan Bell',
];

export const ORIGIN_MILESTONES = [
  {
    index: '01',
    era: '2008',
    title: '@treymichaels',
    summary:
      'The handle is claimed and the beats start: an internet-native producer learning in public, years before streaming made that normal.',
  },
  {
    index: '02',
    era: 'The 2010s',
    title: 'n3wschool.com',
    summary:
      'A tastemaker blog for the SoundCloud and Tumblr era that grew into NewSchoolMag, while the production credits grew alongside it: Ricky Hil, Don Cannon, Hoodie Allen, XV.',
  },
  {
    index: '03',
    era: 'The 2020s',
    title: 'One practice',
    summary:
      'The sound turns atmospheric, and code joins it as a medium: PNTHR, bespoke web work through pnthr.xyz, and first-person games built from the level up.',
  },
];

export const STUDIO_CAPABILITIES = [
  {
    kicker: 'Web & Interactive 3D',
    title: 'Editorial sites & WebGL',
    summary:
      'Custom React, Three.js and interactive canvas builds with real-time 3D and fast edge delivery.',
  },
  {
    kicker: 'Full-Stack & AI',
    title: 'Product & intelligence systems',
    summary:
      'TypeScript platforms, on-chain analytics, browser extensions and local/cloud AI workflows.',
  },
  {
    kicker: 'Security',
    title: 'Contract & app audits',
    summary:
      'Smart contract verification via PNTHR Audit and differential API/plugin security reviews.',
  },
];

export const PLEIADES_PORTALS: PleiadesPortal[] = [
  {
    star: 'Alcyone',
    label: 'Email',
    detail: 'dev@pnthr.xyz',
    href: 'mailto:dev@pnthr.xyz',
    x: 50,
    y: 50,
    primary: true,
  },
  {
    star: 'Atlas',
    label: 'X',
    detail: '@treymichaels',
    href: 'https://x.com/treymichaels',
    x: 82,
    y: 44,
  },
  {
    star: 'Pleione',
    label: 'GitHub',
    detail: '@metathesage',
    href: 'https://github.com/metathesage',
    x: 86,
    y: 28,
  },
  {
    star: 'Electra',
    label: 'Instagram',
    detail: '@treymichaels',
    href: 'https://instagram.com/treymichaels',
    x: 16,
    y: 58,
  },
  {
    star: 'Maia',
    label: 'Spotify',
    detail: 'Trey Michaels',
    href: 'https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj',
    x: 34,
    y: 26,
  },
  {
    star: 'Merope',
    label: 'YouTube',
    detail: 'Trey Michaels',
    href: 'https://www.youtube.com/channel/UC7VHIQhcXZQLDORj4POxNCg',
    x: 44,
    y: 74,
  },
  {
    star: 'Taygeta',
    label: 'Apple Music',
    detail: 'Trey Michaels',
    href: 'https://music.apple.com/us/artist/trey-michaels/1490316339',
    x: 24,
    y: 22,
  },
  {
    star: 'Celaeno',
    label: 'PNTHR',
    detail: 'pnthr.xyz',
    href: 'https://pnthr.xyz',
    x: 19,
    y: 40,
  },
  {
    star: 'Asterope',
    label: 'Brand Kit',
    detail: 'Marks & HTML',
    href: '#brand-kit',
    x: 36,
    y: 14,
  },
];

export const OBSERVATORY_CHAPTERS = [
  { id: 'top', num: '00', label: 'Arrival' },
  { id: 'studio', num: '01', label: 'Studio' },
  { id: 'pnthr', num: '02', label: 'PNTHR' },
  { id: 'games', num: '03', label: 'Games' },
  { id: 'noel', num: '04', label: 'Noel' },
  { id: 'tools', num: '05', label: 'Workshop' },
  { id: 'music', num: '06', label: 'Music' },
  { id: 'brand-kit', num: '07', label: 'Brand Kit' },
  { id: 'contact', num: '08', label: 'Contact' },
];
