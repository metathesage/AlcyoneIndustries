import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  DEFAULT_SPLASH_SETTINGS,
  type LogoMode,
  type PointerFieldMode,
  type SplashSettings,
} from './lib/brandAssets';
import {
  OBSERVATORY_CHAPTERS,
  STUDIO_METRICS,
} from './lib/portfolioData';
import { buildAllDossiers } from './lib/portfolioHelpers';
import { buildStandaloneSplashHtml } from './lib/exportHtml';
import { playMorphChime } from './lib/audioEngine';
import {
  HalftoneSplashCanvas,
  type ReadyAssetsPayload,
} from './components/HalftoneSplashCanvas';
import { TopBar } from './components/TopBar';
import { SplashDock } from './components/SplashDock';
import {
  ScrollProgressBeam,
  StudioMarquee,
} from './components/ScrollProgressBeam';
import { ThreeOrreryViewport } from './components/ThreeOrreryViewport';
import { PnthrSection } from './components/PnthrSection';
import { GamesSection } from './components/GamesSection';
import { NoelWorkshopSection } from './components/NoelWorkshopSection';
import { MusicSection } from './components/MusicSection';
import { BrandAndContactSection } from './components/BrandAndContactSection';
import { DossierDrawer } from './components/DossierDrawer';

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  }, []);

  const dossiers = useMemo(() => buildAllDossiers(), []);

  const [logoMode, setLogoMode] = useState<LogoMode>('orbital');
  const [pointerMode, setPointerMode] = useState<PointerFieldMode>('repel');
  const [settings, setSettings] = useState<SplashSettings>(DEFAULT_SPLASH_SETTINGS);
  const [replayNonce, setReplayNonce] = useState(0);
  const [pulseNonce, setPulseNonce] = useState(0);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exported'>('idle');
  const [readyAssets, setReadyAssets] = useState<ReadyAssetsPayload | null>(null);
  const [activeDossierId, setActiveDossierId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('top');
  const [heroVisible, setHeroVisible] = useState<boolean>(true);
  const exportTimerRef = useRef<number | null>(null);

  const handleSelectLogoMode = useCallback(
    (nextMode: LogoMode) => {
      setLogoMode((current) => {
        if (current !== nextMode) {
          setPulseNonce((n) => n + 1);
          if (settings.soundEnabled) {
            playMorphChime(nextMode === 'mark');
          }
        }
        return nextMode;
      });
    },
    [settings.soundEnabled]
  );

  const handleSettingsChange = useCallback((patch: Partial<SplashSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReplay = useCallback(() => {
    setReplayNonce((n) => n + 1);
  }, []);

  const handleExportHtml = useCallback(() => {
    if (!readyAssets) return;
    const html = buildStandaloneSplashHtml({
      brandName: 'Alcyone Industries',
      initialMode: logoMode,
      pointerMode,
      dotScale: settings.dotScale,
      fieldRadius: settings.fieldRadius,
      orbitalDataUrl: readyAssets.orbitalDataUrl,
      markDataUrl: readyAssets.markDataUrl,
    });

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'alcyone-splash.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setExportStatus('exported');
    if (exportTimerRef.current) {
      window.clearTimeout(exportTimerRef.current);
    }
    exportTimerRef.current = window.setTimeout(() => {
      setExportStatus('idle');
    }, 2600);
  }, [readyAssets, logoMode, pointerMode, settings.dotScale, settings.fieldRadius]);

  // Track active observatory chapter & pause splash canvas when scrolled past hero
  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight || 900;
      const y = window.scrollY;
      setHeroVisible(y < vh * 0.88);

      let current = 'top';
      for (const chapter of OBSERVATORY_CHAPTERS) {
        const el = document.getElementById(chapter.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.36) {
          current = chapter.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Optional auto-morph cycle while hero splash is visible
  useEffect(() => {
    if (!settings.autoMorph || !heroVisible || activeDossierId !== null) return;
    const timer = window.setInterval(() => {
      setLogoMode((prev) => {
        const next = prev === 'orbital' ? 'mark' : 'orbital';
        setPulseNonce((n) => n + 1);
        if (settings.soundEnabled) {
          playMorphChime(next === 'mark');
        }
        return next;
      });
    }, 6200);
    return () => window.clearInterval(timer);
  }, [settings.autoMorph, settings.soundEnabled, heroVisible, activeDossierId]);

  // Keyboard shortcuts while interacting with the splash hero
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeDossierId !== null) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space' && heroVisible) {
        e.preventDefault();
        handleSelectLogoMode(logoMode === 'orbital' ? 'mark' : 'orbital');
      } else if ((e.key === 'r' || e.key === 'R') && heroVisible) {
        handleReplay();
      } else if (e.key === '1' && heroVisible) {
        handleSelectLogoMode('orbital');
      } else if (e.key === '2' && heroVisible) {
        handleSelectLogoMode('mark');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDossierId, heroVisible, logoMode, handleSelectLogoMode, handleReplay]);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current) {
        window.clearTimeout(exportTimerRef.current);
      }
    };
  }, []);

  const handleAnimateMarkInHero = useCallback(
    (mode: LogoMode) => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      handleSelectLogoMode(mode);
    },
    [handleSelectLogoMode]
  );

  return (
    <div
      className="relative min-h-screen w-full bg-[#050507] text-[#F4F5F8]"
      data-active-section={activeSection}
      data-logo-mode={logoMode}
    >
      {/* Top 1px Champagne-Gold Spatial Progress Beam */}
      <ScrollProgressBeam />

      {/* Top 3-zone Navigation Bar */}
      <TopBar
        activeSection={activeSection}
        onBrandClick={() => {
          if (window.scrollY < 40) {
            handleReplay();
          }
        }}
        onOpenDossiers={() => setActiveDossierId('studio')}
      />

      {/* Right-edge Observatory Chapter Rail (wide desktop) */}
      <aside
        aria-label="Observatory chapters"
        className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 xl:flex"
      >
        {OBSERVATORY_CHAPTERS.map((chapter) => {
          const active = activeSection === chapter.id;
          return (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className={`group flex items-center justify-end gap-2 py-0.5 text-[11px] font-mono transition-colors ${
                active ? 'text-[#EFE5CF]' : 'text-[#6A7182] hover:text-[#F4F5F8]'
              }`}
            >
              <span
                className={`transition-opacity ${
                  active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {chapter.label}
              </span>
              <span className="tabular-nums">{chapter.num}</span>
            </a>
          );
        })}
      </aside>

      {/* Chapter 00: Interactive Full-Viewport Halftone Splash Hero */}
      <section
        id="top"
        aria-label="Alcyone Interactive Splash Hero"
        className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#050507]"
      >
        <HalftoneSplashCanvas
          mode={logoMode}
          pointerMode={pointerMode}
          settings={settings}
          replayNonce={replayNonce}
          pulseNonce={pulseNonce}
          autostart={autostart}
          dimmed={!heroVisible || activeDossierId !== null}
          onAssetsReady={setReadyAssets}
        />

        {/* Subtle bottom atmospheric vignette framing the typography cleanly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-72 bg-gradient-to-t from-[#050507] via-[#050507]/65 to-transparent"
        />

        {/* Quiet Editorial Arrival Copy positioned cleanly below the celestial emblem */}
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex flex-col items-center px-5 text-center sm:bottom-24">
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#949BA8]">
            η Tauri · RA 03h 47m 29.1s · DEC +24° 06′ 18″
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[0.22em] text-[#F4F5F8] sm:text-6xl">
            ALCYONE
          </h1>
          <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#A3AAB8] sm:text-sm">
            A studio for intelligent software, games and the worlds between them.
          </p>

          <div className="pointer-events-auto mt-4 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://pnthr.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F8] px-4 py-2 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] whitespace-nowrap"
            >
              <span>Visit PNTHR</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#studio"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-[#0B0C10]/90 px-4 py-2 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap"
            >
              <span>Enter 3D Studio</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Floating Interactive Halftone Control Dock (stays anchored to Splash Hero) */}
        <SplashDock
          logoMode={logoMode}
          pointerMode={pointerMode}
          settings={settings}
          canExport={readyAssets !== null}
          exportStatus={exportStatus}
          onLogoModeChange={handleSelectLogoMode}
          onPointerModeChange={setPointerMode}
          onSettingsChange={handleSettingsChange}
          onReplay={handleReplay}
          onExportHtml={handleExportHtml}
        />
      </section>

      {/* Architectural Discipline Marquee Ribbon */}
      <StudioMarquee />

      {/* Main Scrollable Portfolio Content */}
      <main className="relative z-10 bg-[#050507]">
        {/* Chapter 01: The Studio Manifesto + Live 3D Alcyone Celestial Orrery */}
        <section
          id="studio"
          aria-labelledby="studio-heading"
          className="py-24 sm:py-32"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              {/* Left: Editorial Manifesto */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
                    01 · Alcyone · η Tauri, the brightest star of the Pleiades
                  </p>
                  <h2 id="studio-heading" className="sr-only">
                    The Studio
                  </h2>
                  <p className="mt-5 font-display text-3xl leading-[1.24] font-normal text-[#F4F5F8] sm:text-4xl [text-wrap:balance]">
                    Alcyone builds intelligence you can use: a{' '}
                    <em className="text-[#EFE5CF]">market radar</em> that reads
                    wallets like a detective,{' '}
                    <em className="text-[#EFE5CF]">AI co-pilots</em> that answer
                    in verdicts,{' '}
                    <em className="text-[#EFE5CF]">browser extensions</em> that
                    see what pages hide, and games that run in a tab with{' '}
                    <em className="text-[#EFE5CF]">nothing to install</em>.
                  </p>
                  <p className="mt-5 text-sm leading-relaxed text-[#949BA8]">
                    Every instrument on this page—from real-time WebGL worlds to
                    multi-chain radar pipelines and analog electronic records—is
                    engineered under one roof with zero bloat.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveDossierId('studio')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F8] px-5 py-2.5 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] cursor-pointer"
                  >
                    <span>Read Studio Dossier</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href="#pnthr"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF]"
                  >
                    <span>Inspect PNTHR</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Right: Live Interactive Three.js PBR Alcyone Celestial Orrery */}
              <div className="lg:col-span-7">
                <ThreeOrreryViewport />
              </div>
            </div>

            {/* Full-width 4-column studio metrics strip below split */}
            <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-10 sm:grid-cols-4">
              {STUDIO_METRICS.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-3xl font-medium tabular-nums text-[#F4F5F8] sm:text-4xl">
                    {item.value}
                  </dt>
                  <dd className="mt-1.5 text-xs text-[#949BA8]">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Chapter 02: Flagship PNTHR */}
        <PnthrSection onOpenDossier={setActiveDossierId} />

        {/* Chapter 03: Games */}
        <GamesSection onOpenDossier={setActiveDossierId} />

        {/* Chapters 04 & 05: Alcyone Noel & Workshop / Open Source */}
        <NoelWorkshopSection onOpenDossier={setActiveDossierId} />

        {/* Chapter 06: Music — Trey Michaels */}
        <MusicSection />

        {/* Chapters 07 & 08: Origin, Brand Kit & HTML Export, Contact & Seven Sisters Coda */}
        <BrandAndContactSection
          canExport={readyAssets !== null}
          exportStatus={exportStatus}
          onExportHtml={handleExportHtml}
          onAnimateMarkInHero={handleAnimateMarkInHero}
          onOpenDossier={setActiveDossierId}
        />
      </main>

      {/* Slide-over Project & Studio Dossier Drawer */}
      <DossierDrawer
        dossiers={dossiers}
        activeId={activeDossierId}
        onSelect={setActiveDossierId}
        onClose={() => setActiveDossierId(null)}
      />
    </div>
  );
}
