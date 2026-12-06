import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { BRAND_ASSETS, type LogoMode } from '../lib/brandAssets';
import {
  ORIGIN_MILESTONES,
  PLEIADES_PORTALS,
  STUDIO_CAPABILITIES,
} from '../lib/portfolioData';

type SurfacePlate = 'obsidian' | 'graphite' | 'paper';

interface BrandAndContactSectionProps {
  canExport: boolean;
  exportStatus: 'idle' | 'exported';
  onExportHtml: () => void;
  onAnimateMarkInHero: (mode: LogoMode) => void;
  onOpenDossier: (id: string) => void;
}

const PALETTE_SWATCHES = [
  { name: 'Obsidian Void', hex: '#050507' },
  { name: 'Deep Graphite', hex: '#0B0C10' },
  { name: 'Muted Silver', hex: '#949BA8' },
  { name: 'Starlight Ice', hex: '#D8E4FF' },
  { name: 'Alcyone Warmth', hex: '#EFE5CF' },
  { name: 'Pure Starlight', hex: '#F4F5F8' },
];

function formatCentralTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'CT';
  }
}

export function BrandAndContactSection({
  canExport,
  exportStatus,
  onExportHtml,
  onAnimateMarkInHero,
  onOpenDossier,
}: BrandAndContactSectionProps) {
  const [surface, setSurface] = useState<SurfacePlate>('obsidian');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeStar, setActiveStar] = useState<string>('Alcyone');
  const [studioTime, setStudioTime] = useState<string>(() => formatCentralTime());

  useEffect(() => {
    const id = window.setInterval(() => {
      setStudioTime(formatCentralTime());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyHex = (hex: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(hex);
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText('dev@pnthr.xyz');
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const plateSurfaceClass =
    surface === 'paper'
      ? 'bg-[#F4F3EF] border-black/10'
      : surface === 'graphite'
      ? 'bg-[#12141B] border-white/10'
      : 'bg-[#050507] border-white/10';

  const imageFilterClass = surface === 'paper' ? 'invert contrast-125' : '';
  const selectedPortal =
    PLEIADES_PORTALS.find((p) => p.star === activeStar) ?? PLEIADES_PORTALS[0];

  return (
    <>
      {/* Chapter 07: Origin Chronology & Interactive Brand Kit */}
      <section
        id="brand-kit"
        aria-labelledby="origin-heading"
        className="border-t border-white/[0.08] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Origin Chronology */}
          <div className="border-b border-white/[0.08] pb-16">
            <p className="text-xs font-medium tracking-[0.12em] text-[#EFE5CF]">
              Archive Chronology · 2008 – 2026
            </p>
            <h2
              id="origin-heading"
              className="mt-3 font-display text-4xl font-medium tracking-tight text-[#F4F5F8] sm:text-5xl"
            >
              Origin
            </h2>

            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {ORIGIN_MILESTONES.map((step) => (
                <li
                  key={step.index}
                  className="border-t border-white/[0.09] pt-5"
                >
                  <p className="font-mono text-xs text-[#949BA8]">
                    {step.index} · {step.era}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium text-[#F4F5F8]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#949BA8]">
                    {step.summary}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Interactive Brand Marks & Standalone Splash HTML Exporter */}
          <div className="pt-16">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.12em] text-[#EFE5CF]">
                  Brand Identity &amp; Splash Kit
                </p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-[#F4F5F8] sm:text-4xl">
                  Celestial Marks &amp; Standalone HTML
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#949BA8]">
                  Inspect both original Alcyone halftone marks across dark and inverted
                  light plates, trigger either logo in the interactive splash hero above,
                  or download a zero-dependency <code className="font-mono text-xs text-[#F4F5F8]">alcyone-splash.html</code>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div
                  role="group"
                  aria-label="Preview logo plate background"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0C0D12] p-1"
                >
                  {(
                    [
                      { id: 'obsidian', label: 'Obsidian' },
                      { id: 'graphite', label: 'Graphite' },
                      { id: 'paper', label: 'Inverted Paper' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSurface(item.id)}
                      aria-pressed={surface === item.id}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        surface === item.id
                          ? 'bg-white/14 text-[#F4F5F8]'
                          : 'text-[#949BA8] hover:text-[#F4F5F8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onExportHtml}
                  disabled={!canExport}
                  data-export-status={exportStatus}
                  className="inline-flex items-center gap-2 rounded-full bg-[#EFE5CF] px-4 py-2 text-xs font-medium text-[#050507] transition-colors hover:bg-white disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {exportStatus === 'exported'
                      ? 'Downloaded HTML'
                      : 'Download Standalone HTML'}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
              {(['orbital', 'mark'] as const).map((key) => {
                const asset = BRAND_ASSETS[key];
                return (
                  <article
                    key={asset.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10]"
                  >
                    <div
                      className={`flex aspect-[3/2] items-center justify-center border-b p-8 transition-colors duration-300 ${plateSurfaceClass}`}
                    >
                      <img
                        src={asset.src}
                        alt={`${asset.name} — ${asset.subtitle}`}
                        referrerPolicy="no-referrer"
                        className={`max-h-full max-w-full object-contain transition-all duration-300 ${
                          key === 'mark' ? 'w-3/5' : 'w-full'
                        } ${imageFilterClass}`}
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:flex-nowrap">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-[#F4F5F8]">
                          {asset.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#949BA8]">{asset.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAnimateMarkInHero(asset.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap sm:self-center cursor-pointer"
                      >
                        <span>Animate in Hero</span>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Click-to-copy calibrated palette strip */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {PALETTE_SWATCHES.map((swatch) => {
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleCopyHex(swatch.hex)}
                    className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#0B0C10] px-3 py-2.5 text-left transition-colors hover:border-white/22 cursor-pointer"
                  >
                    <span
                      className="h-5 w-5 rounded border border-white/15 shrink-0"
                      style={{ backgroundColor: swatch.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-[#F4F5F8]">
                        {isCopied ? 'Copied' : swatch.name}
                      </p>
                      <p className="font-mono text-[10px] text-[#7C8392]">
                        {swatch.hex}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 08: Contact & Build Something with Alcyone */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="border-t border-white/[0.08] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.12em] text-[#EFE5CF]">
              Commissions &amp; Collaboration
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-display text-4xl font-medium tracking-tight text-[#F4F5F8] sm:text-5xl [text-wrap:balance]"
            >
              Build something with Alcyone
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STUDIO_CAPABILITIES.map((cap) => (
              <div
                key={cap.title}
                className="rounded-2xl border border-white/10 bg-[#0B0C10] p-6"
              >
                <p className="text-xs text-[#EFE5CF]">{cap.kicker}</p>
                <h3 className="mt-2 font-display text-2xl font-medium text-[#F4F5F8]">
                  {cap.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#949BA8]">
                  {cap.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-6 rounded-2xl border border-white/10 bg-[#0B0C10] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="text-xs text-[#949BA8]">Direct Studio Line</p>
              <a
                href="mailto:dev@pnthr.xyz"
                className="mt-1 inline-block font-display text-3xl font-medium text-[#F4F5F8] transition-colors hover:text-[#EFE5CF] sm:text-4xl"
              >
                dev@pnthr.xyz
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-copied={copiedEmail ? 'true' : 'false'}
                className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#EFE5CF]" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
              <a
                href="https://github.com/metathesage"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#F4F5F8] px-5 py-2.5 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] whitespace-nowrap"
              >
                <span>GitHub @metathesage</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Coda: The Seven Sisters Interactive Constellation Footer */}
      <footer className="border-t border-white/[0.08] bg-[#040406] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.12em] text-[#EFE5CF]">
                Coda · The Seven Sisters
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium text-[#F4F5F8] sm:text-4xl">
                Every star here is a door.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#949BA8]">
                The Pleiades, drawn from their real positions. Alcyone is the brightest
                of them and the way to reach the studio; the rest lead to the work.
              </p>

              {/* Selected star destination readout */}
              <div className="mt-6 rounded-xl border border-white/10 bg-[#0B0C10] p-4">
                <p className="font-mono text-[11px] text-[#7C8392]">
                  Selected Star · {selectedPortal.star}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#F4F5F8]">
                      {selectedPortal.label}
                    </p>
                    <p className="text-xs text-[#949BA8]">{selectedPortal.detail}</p>
                  </div>
                  <a
                    href={selectedPortal.href}
                    target={selectedPortal.href.startsWith('http') ? '_blank' : undefined}
                    rel={
                      selectedPortal.href.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#EFE5CF] transition-colors hover:border-[#EFE5CF] whitespace-nowrap"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive SVG Pleiades Constellation Map */}
            <div className="rounded-2xl border border-white/10 bg-[#07080C] p-5 lg:col-span-7">
              <svg
                viewBox="0 0 500 260"
                className="block h-auto w-full"
                role="img"
                aria-label="Interactive Pleiades constellation links"
              >
                {/* Constellation sightlines radiating from Alcyone */}
                {PLEIADES_PORTALS.filter((p) => !p.primary).map((p) => {
                  const isHighlighted = activeStar === p.star;
                  return (
                    <line
                      key={`line-${p.star}`}
                      x1={250}
                      y1={130}
                      x2={p.x * 5}
                      y2={p.y * 2.6}
                      stroke={isHighlighted ? '#EFE5CF' : 'rgba(244,245,248,0.14)'}
                      strokeWidth={isHighlighted ? 1.2 : 0.8}
                    />
                  );
                })}

                {PLEIADES_PORTALS.map((p) => {
                  const cx = p.x * 5;
                  const cy = p.y * 2.6;
                  const isActive = activeStar === p.star;
                  return (
                    <a
                      key={p.star}
                      href={p.href}
                      target={p.href.startsWith('http') ? '_blank' : undefined}
                      rel={p.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onMouseEnter={() => setActiveStar(p.star)}
                      onFocus={() => setActiveStar(p.star)}
                      aria-label={`${p.star} — ${p.label}: ${p.detail}`}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={p.primary ? 18 : 13}
                        fill="transparent"
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 10 : p.primary ? 8 : 5}
                        fill={p.primary || isActive ? '#EFE5CF' : '#D8E4FF'}
                        fillOpacity={isActive ? 0.22 : 0.1}
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={p.primary ? 4.2 : isActive ? 3.5 : 2.5}
                        fill={p.primary || isActive ? '#FFFFFF' : '#CBD5E8'}
                      />
                      <text
                        x={cx}
                        y={cy + (p.primary ? 18 : 15)}
                        textAnchor="middle"
                        fill={isActive || p.primary ? '#F4F5F8' : '#949BA8'}
                        fontSize="10"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {p.star}
                      </text>
                    </a>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Studio Colophon & Live Central Time */}
          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-10 text-xs sm:grid-cols-4">
            <div>
              <p className="text-[#7C8392]">Design &amp; Code</p>
              <a
                href="https://github.com/metathesage"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-block text-sm text-[#F4F5F8] hover:text-[#EFE5CF]"
              >
                @metathesage
              </a>
            </div>
            <div>
              <p className="text-[#7C8392]">Music</p>
              <a
                href="https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-block text-sm text-[#F4F5F8] hover:text-[#EFE5CF]"
              >
                Trey Michaels
              </a>
            </div>
            <div>
              <p className="text-[#7C8392]">Write</p>
              <a
                href="mailto:dev@pnthr.xyz"
                className="mt-1.5 inline-block text-sm text-[#F4F5F8] hover:text-[#EFE5CF]"
              >
                dev@pnthr.xyz
              </a>
            </div>
            <div>
              <p className="text-[#7C8392]">Studio Time</p>
              <p className="mt-1.5 font-mono text-sm tabular-nums text-[#F4F5F8]">
                {studioTime} CT
              </p>
              <p className="mt-0.5 text-[#7C8392]">Minneapolis / Chicago</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-[#7C8392] sm:flex-row sm:items-center">
            <p>
              © 2026 Alcyone Industries · Code by @metathesage · Music by Trey Michaels
            </p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => onOpenDossier('studio')}
                className="text-[#949BA8] transition-colors hover:text-[#F4F5F8] cursor-pointer"
              >
                Studio Dossier
              </button>
              <a
                href="#top"
                className="inline-flex items-center gap-1 text-[#949BA8] transition-colors hover:text-[#F4F5F8]"
              >
                <span>Back to the first star</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
