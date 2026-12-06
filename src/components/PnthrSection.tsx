import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PNTHR_METRICS, PNTHR_MODULES } from '../lib/portfolioData';
import { PORTFOLIO_IMAGES } from '../lib/portfolioImages';
import { SpatialTiltCard } from './SpatialTiltCard';

interface PnthrSectionProps {
  onOpenDossier: (id: string) => void;
}

export function PnthrSection({ onOpenDossier }: PnthrSectionProps) {
  const [activeModuleId, setActiveModuleId] = useState<string>(PNTHR_MODULES[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const activeModule =
    PNTHR_MODULES.find((m) => m.id === activeModuleId) ?? PNTHR_MODULES[0];

  return (
    <section
      id="pnthr"
      aria-labelledby="pnthr-heading"
      className="relative border-t border-white/[0.08] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Editorial Lead */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
              02 · Flagship Intelligence Platform
            </p>
            <h2
              id="pnthr-heading"
              className="mt-3 font-display text-4xl font-medium tracking-[0.04em] text-[#F4F5F8] sm:text-6xl [text-wrap:balance]"
            >
              PNTHR
            </h2>
            <p className="mt-3 font-display text-2xl italic text-[#D8E4FF]/90 sm:text-3xl">
              Smart money leaves a trail. PNTHR hunts it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://pnthr.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F8] px-5 py-2.5 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] whitespace-nowrap"
            >
              <span>Open pnthr.xyz</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onOpenDossier('pnthr')}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap cursor-pointer"
            >
              <span>PNTHR Dossier</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Full-bleed Cinema Plate + Interactive Telemetry Split */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Nano Banana Obsidian Observatory Visual inside 3D SpatialTiltCard */}
          <SpatialTiltCard
            maxTilt={3.2}
            className="flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#090A0F] lg:col-span-7"
          >
            <div className="relative h-full min-h-[340px] w-full overflow-hidden bg-[#07080C] sm:min-h-[420px]">
              {!imgFailed ? (
                <img
                  src={PORTFOLIO_IMAGES.pnthrRadar.src}
                  alt={PORTFOLIO_IMAGES.pnthrRadar.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F121B] via-[#08090D] to-[#12100B] p-8">
                  <span className="font-display text-3xl text-[#EFE5CF]">PNTHR Radar</span>
                </div>
              )}

              {/* Measured bottom contrast scrim for crisp architectural caption */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8">
                <p className="font-mono text-[11px] text-[#EFE5CF]">
                  {activeModule.chains.join(' · ')}
                </p>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#E3E7F0]">
                  An on-chain intelligence platform for retail traders. Paste any
                  wallet, coin or collection and PNTHR reads it: who is
                  accumulating, who is exiting, what the smart money did first. One
                  radar across Base, Ethereum, Solana and BNB, with an AI co-pilot
                  that answers in verdicts, not threads.
                </p>
              </div>
            </div>
          </SpatialTiltCard>

          {/* Right: Interactive 7-Module Telemetry Inspector */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0B10] p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                <p className="font-mono text-[11px] text-[#949BA8]">
                  pnthr.xyz / {activeModule.id}
                </p>
                <p className="font-mono text-xs tabular-nums text-[#EFE5CF]">
                  {activeModule.metricValue}
                </p>
              </div>

              {/* Interactive Module Selector Tabs */}
              <div
                className="mt-4 flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="PNTHR screens"
              >
                {PNTHR_MODULES.map((mod) => {
                  const active = mod.id === activeModule.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveModuleId(mod.id)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F4F5F8] text-[#050507]'
                          : 'bg-white/[0.04] text-[#949BA8] hover:bg-white/[0.08] hover:text-[#F4F5F8]'
                      }`}
                    >
                      {mod.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                <h3 className="font-display text-2xl font-medium text-[#F4F5F8]">
                  {activeModule.name}
                </h3>
                <p className="mt-1 text-xs text-[#EFE5CF]">{activeModule.headline}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#A3AAB8]">
                  {activeModule.summary}
                </p>
              </div>

              {/* Unboxed Hairline Signal Readout */}
              <div className="mt-6 border-t border-white/[0.08] pt-4">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#7C8494]">
                  <span>{activeModule.metricLabel}</span>
                  <span>{activeModule.name}</span>
                </div>
                <div className="mt-3 divide-y divide-white/[0.07]">
                  {activeModule.signals.map((sig) => (
                    <div
                      key={sig.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-xs"
                    >
                      <span className="text-[#949BA8]">{sig.label}</span>
                      <div className="flex items-baseline gap-2.5 text-right font-mono tabular-nums">
                        <span className="font-medium text-[#F4F5F8]">{sig.value}</span>
                        <span className="text-[11px] text-[#EFE5CF]">{sig.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-6 border-t border-white/[0.08] pt-4 font-mono text-[11px] text-[#7D8494]">
              Next.js · TypeScript · Wagmi + Reown · Neon Postgres · Upstash Redis · Electron
            </p>
          </div>
        </div>

        {/* 4-column quantitative proof strip directly beneath flagship split */}
        <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-10 sm:grid-cols-4">
          {PNTHR_METRICS.map((item) => (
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
  );
}
