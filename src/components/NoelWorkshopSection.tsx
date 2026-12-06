import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  NOEL_FRAMES,
  WORKSHOP_TOOLS,
  type ToolCategory,
} from '../lib/portfolioData';
import { filterToolsByCategory } from '../lib/portfolioHelpers';
import { PORTFOLIO_IMAGES } from '../lib/portfolioImages';
import { SpatialTiltCard } from './SpatialTiltCard';

interface NoelWorkshopSectionProps {
  onOpenDossier: (id: string) => void;
}

const TOOL_FILTERS: { id: ToolCategory; label: string }[] = [
  { id: 'all', label: 'All (16)' },
  { id: 'extension', label: 'Extensions' },
  { id: 'app', label: 'Desktop & Apps' },
  { id: 'opensource', label: 'Lab & GitHub' },
];

// Deterministic subtle drifting snow specks (no Math.random during render)
const SNOW_SPECKS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 19 + 7) % 94}%`,
  size: i % 3 === 0 ? 3 : 2,
  delay: `${-((i * 1.1) % 8).toFixed(1)}s`,
  duration: `${(7.5 + (i % 5) * 1.4).toFixed(1)}s`,
}));

// Camera framing keyframes along the winter pine clearing photograph
const NOEL_CAMERA_TRANSFORMS = [
  'scale(1.02) translate3d(0%, 0%, 0)',
  'scale(1.09) translate3d(-1.5%, -1%, 0)',
  'scale(1.18) translate3d(0%, -2.5%, 0)',
  'scale(1.24) translate3d(-3.2%, 1.5%, 0)',
  'scale(1.32) translate3d(-5.5%, -3.5%, 0)',
  'scale(1.12) translate3d(1.5%, 3.5%, 0)',
];

export function NoelWorkshopSection({ onOpenDossier }: NoelWorkshopSectionProps) {
  const [noelIdx, setNoelIdx] = useState(0);
  const [toolCategory, setToolCategory] = useState<ToolCategory>('all');
  const [noelImgFailed, setNoelImgFailed] = useState(false);

  const activeFrame = NOEL_FRAMES[noelIdx] ?? NOEL_FRAMES[0];
  const filteredTools = filterToolsByCategory(WORKSHOP_TOOLS, toolCategory);
  const cameraTransform = NOEL_CAMERA_TRANSFORMS[noelIdx] ?? NOEL_CAMERA_TRANSFORMS[0];

  return (
    <>
      {/* Chapter 04: Alcyone Noel — Interactive Winter Camera Story */}
      <section
        id="noel"
        aria-labelledby="noel-heading"
        className="border-t border-white/[0.08] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Interactive Depth-Parallax Winter Forest Camera Stage */}
            <SpatialTiltCard
              maxTilt={3.0}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#07090F] lg:col-span-7"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#080A10] px-5 py-3 text-[11px] font-mono text-[#949BA8]">
                <span>Frame {activeFrame.index} / 06</span>
                <span className="tabular-nums text-[#EFE5CF]">
                  {activeFrame.cameraZ}
                </span>
              </div>

              <div className="relative flex-1 min-h-[300px] overflow-hidden bg-[#06080E] sm:min-h-[360px]">
                {!noelImgFailed ? (
                  <img
                    src={PORTFOLIO_IMAGES.noelForest.src}
                    alt={`Alcyone Noel Frame ${activeFrame.index}: ${activeFrame.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => setNoelImgFailed(true)}
                    style={{ transform: cameraTransform }}
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#0C1220] to-[#05060A] p-8">
                    <span className="font-display text-2xl text-[#EFE5CF]">
                      {activeFrame.title}
                    </span>
                  </div>
                )}

                {/* Warm tungsten glow modulation synced to frame warmth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-700"
                  style={{
                    opacity: activeFrame.warmth * 0.45,
                    background:
                      'radial-gradient(60% 45% at 50% 42%, rgba(244, 212, 146, 0.28), transparent 72%)',
                  }}
                />

                {/* Subtle drifting snow atmosphere */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  {SNOW_SPECKS.map((flake, idx) => (
                    <span
                      key={idx}
                      className="alcyone-snow-flake absolute top-0 rounded-full bg-white/75"
                      style={{
                        left: flake.left,
                        width: `${flake.size}px`,
                        height: `${flake.size}px`,
                        animationDelay: flake.delay,
                        animationDuration: flake.duration,
                      }}
                    />
                  ))}
                </div>

                {/* Measured bottom contrast scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/35 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 z-10 p-6">
                  <h3 className="font-display text-2xl font-medium text-[#F4F5F8] sm:text-3xl">
                    {activeFrame.title}
                  </h3>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#CBD1DE]">
                    {activeFrame.caption}
                  </p>
                </div>
              </div>
            </SpatialTiltCard>

            {/* Editorial Copy + Frame Scrubber Controls */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-5">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
                  04 · Alcyone Noel
                </p>
                <h2
                  id="noel-heading"
                  className="mt-3 font-display text-4xl font-medium tracking-[0.04em] text-[#F4F5F8] sm:text-5xl [text-wrap:balance]"
                >
                  The Quiet Season
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#A3AAB8] sm:text-base">
                  A winter story you walk through by scrolling. The camera moves
                  through a forest at night, past a strand of warm glass bulbs, the
                  small objects of the season and a reindeer passing in the
                  half-light. Scroll is the camera; the camera is the story.
                </p>

                <div className="mt-7">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8596]">
                    <span>Scrub Camera Sequence</span>
                    <span className="tabular-nums text-[#EFE5CF]">
                      {activeFrame.index} / 06
                    </span>
                  </div>

                  {/* Continuous Camera Depth Range Slider */}
                  <div className="mt-3">
                    <input
                      type="range"
                      min={0}
                      max={NOEL_FRAMES.length - 1}
                      step={1}
                      value={noelIdx}
                      onChange={(e) => setNoelIdx(Number(e.target.value))}
                      aria-label="Scrub Alcyone Noel camera depth"
                      className="alcyone-range w-full"
                    />
                  </div>

                  <div
                    className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6"
                    role="tablist"
                    aria-label="Noel sequence frames"
                  >
                    {NOEL_FRAMES.map((frame, i) => {
                      const active = i === noelIdx;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`Frame ${i + 1}: ${frame.title}`}
                          onClick={() => setNoelIdx(i)}
                          className={`rounded-lg border px-2 py-2 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'border-[#EFE5CF] bg-[#EFE5CF] font-medium text-[#050507]'
                              : 'border-white/10 bg-[#0B0C10] text-[#949BA8] hover:border-white/25 hover:text-[#F4F5F8]'
                          }`}
                        >
                          {frame.index}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-white/[0.08] pt-6">
                <p className="font-mono text-[11px] text-[#7D8596]">
                  Three.js · glTF · Scroll-driven camera
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://alcyone-noel.pages.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F8] px-5 py-2.5 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] whitespace-nowrap"
                  >
                    <span>Walk Through It</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenDossier('noel')}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap cursor-pointer"
                  >
                    <span>Noel Dossier</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 05: The Workshop — Tools, Apps & Open Source */}
      <section
        id="tools"
        aria-labelledby="tools-heading"
        className="border-t border-white/[0.08] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
                05 · The Workshop · github.com/metathesage
              </p>
              <h2
                id="tools-heading"
                className="mt-3 font-display text-4xl font-medium tracking-[0.04em] text-[#F4F5F8] sm:text-5xl [text-wrap:balance]"
              >
                Tools, apps and extensions
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#949BA8] sm:text-base">
                Software built to see, hunt, research and make things
                faster—spanning browser extensions, native Tauri tools, security
                auditing, and open-source agent frameworks.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0B0C10] p-1"
              role="group"
              aria-label="Filter workshop tools"
            >
              {TOOL_FILTERS.map((f) => {
                const active = toolCategory === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setToolCategory(f.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F4F5F8] text-[#050507]'
                        : 'text-[#949BA8] hover:text-[#F4F5F8]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredTools.map((tool) => {
              const indexLabel = String(
                WORKSHOP_TOOLS.findIndex((item) => item.id === tool.id) + 1
              ).padStart(2, '0');
              return (
                <article
                  key={tool.id}
                  className="group flex flex-col justify-between rounded-xl border border-white/[0.09] bg-[#0A0B10] p-5 transition-colors hover:border-[#EFE5CF]/35 hover:bg-[#0E1017]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="tabular-nums text-[#EFE5CF]/80">
                        {indexLabel}
                      </span>
                      <span className="truncate text-[#7C8494]">{tool.kind}</span>
                    </div>
                    <h3 className="mt-3.5 text-base font-medium text-[#F4F5F8] transition-colors group-hover:text-[#EFE5CF]">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#949BA8]">
                      {tool.summary}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-white/[0.07] pt-3.5">
                    <p className="font-mono text-[10px] text-[#757D8E]">{tool.stack}</p>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDossier(tool.id)}
                        aria-label={`Open dossier for ${tool.name}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#F4F5F8] transition-colors hover:text-[#EFE5CF] cursor-pointer"
                      >
                        <span>Dossier</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>

                      {tool.href && (
                        <a
                          href={tool.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[#949BA8] transition-colors hover:text-[#EFE5CF]"
                        >
                          <span>{tool.ctaLabel ?? 'Open'}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
