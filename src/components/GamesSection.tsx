import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GAME_PROJECTS, type GameCategory, type GameProject } from '../lib/portfolioData';
import { filterGamesByCategory } from '../lib/portfolioHelpers';
import { PORTFOLIO_IMAGES } from '../lib/portfolioImages';
import { SpatialTiltCard } from './SpatialTiltCard';

interface GamesSectionProps {
  onOpenDossier: (id: string) => void;
}

const GAME_FILTERS: { id: GameCategory; label: string }[] = [
  { id: 'all', label: 'All Worlds (8)' },
  { id: 'browser', label: 'Browser 3D' },
  { id: 'engine', label: 'Unreal / Jam' },
  { id: 'portal', label: 'Portals' },
];

const FEATURED_GAME_MEDIA: Record<
  string,
  { src: string; alt: string; gradientFallback: string }
> = {
  'nu-light': {
    src: PORTFOLIO_IMAGES.nuLightArena.src,
    alt: PORTFOLIO_IMAGES.nuLightArena.alt,
    gradientFallback: 'from-[#161922] via-[#0A0B10] to-[#1A1610]',
  },
  frostline: {
    src: PORTFOLIO_IMAGES.frostlineIsle.src,
    alt: PORTFOLIO_IMAGES.frostlineIsle.alt,
    gradientFallback: 'from-[#1B1419] via-[#0B0C10] to-[#131720]',
  },
  'pirates-glory': {
    src: PORTFOLIO_IMAGES.piratesArchipelago.src,
    alt: PORTFOLIO_IMAGES.piratesArchipelago.alt,
    gradientFallback: 'from-[#141721] via-[#0A0B0F] to-[#1D160E]',
  },
};

function FeaturedCinemaCard({
  game,
  wide,
  onOpenDossier,
}: {
  game: GameProject;
  wide: boolean;
  onOpenDossier: (id: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const media = FEATURED_GAME_MEDIA[game.id];

  return (
    <SpatialTiltCard
      maxTilt={3.5}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0A0B10] transition-colors hover:border-[#EFE5CF]/35 ${
        wide ? 'lg:col-span-2' : ''
      }`}
    >
      <article className="flex h-full flex-col">
        <div
          className={`relative w-full overflow-hidden bg-[#06070B] ${
            wide ? 'aspect-[21/9] min-h-[290px]' : 'aspect-[16/10] min-h-[240px]'
          }`}
        >
          {media && !imgFailed ? (
            <img
              src={media.src}
              alt={media.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${
                media?.gradientFallback ?? 'from-[#12141D] to-[#06070B]'
              }`}
            >
              <span className="font-display text-3xl text-[#EFE5CF]">{game.title}</span>
            </div>
          )}

          {/* Measured bottom scrim for legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B10] via-[#0A0B10]/35 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-7">
            <p className="font-mono text-[11px] text-[#EFE5CF]">{game.subtitle}</p>
            <h3 className="mt-1.5 font-display text-3xl font-medium text-[#F4F5F8] sm:text-4xl">
              {game.title}
            </h3>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-6 p-6 sm:p-7">
          <div>
            <p className="text-sm leading-relaxed text-[#B6BDCA]">{game.summary}</p>
            <p className="mt-3 font-display text-base italic text-[#EFE5CF]/85">
              {game.philosophy}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
            <span className="font-mono text-[11px] text-[#7D8596]">{game.stack}</span>

            <div className="flex items-center gap-3">
              {game.href && (
                <a
                  href={game.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F8] px-4 py-1.5 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF] whitespace-nowrap"
                >
                  <span>{game.ctaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onOpenDossier(game.id)}
                aria-label={`Open dossier for ${game.title}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap cursor-pointer"
              >
                <span>Dossier</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </SpatialTiltCard>
  );
}

export function GamesSection({ onOpenDossier }: GamesSectionProps) {
  const [category, setCategory] = useState<GameCategory>('all');
  const filteredGames = filterGamesByCategory(GAME_PROJECTS, category);

  const featuredGames = filteredGames.filter((g) => Boolean(FEATURED_GAME_MEDIA[g.id]));
  const catalogGames = filteredGames.filter((g) => !FEATURED_GAME_MEDIA[g.id]);

  return (
    <section
      id="games"
      aria-labelledby="games-heading"
      className="border-t border-white/[0.08] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
              03 · Interactive Worlds
            </p>
            <h2
              id="games-heading"
              className="mt-3 font-display text-4xl font-medium tracking-[0.04em] text-[#F4F5F8] sm:text-5xl [text-wrap:balance]"
            >
              Games
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#949BA8] sm:text-base">
              Worlds you can play, most of them right in the browser. Custom
              netcode, cel-shaded pipelines, and headless-tested systems.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0B0C10] p-1"
            role="group"
            aria-label="Filter games by platform"
          >
            {GAME_FILTERS.map((f) => {
              const active = category === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCategory(f.id)}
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

        {/* Flagship 3D Spatial Cinema Bento (Nano Banana Art) */}
        {featuredGames.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {featuredGames.map((game, idx) => (
              <FeaturedCinemaCard
                key={game.id}
                game={game}
                wide={idx === 0 && featuredGames.length >= 2}
                onOpenDossier={onOpenDossier}
              />
            ))}
          </div>
        )}

        {/* Secondary Worlds Architectural Ledger (Zero cheap vector clipart) */}
        {catalogGames.length > 0 && (
          <div className={featuredGames.length > 0 ? 'mt-12' : 'mt-10'}>
            {featuredGames.length > 0 && (
              <p className="mb-4 font-mono text-[11px] tracking-[0.14em] text-[#7D8596]">
                Extended World Catalog · UE5, Headless Sim & Complete Portals
              </p>
            )}
            <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-[#0A0B10]">
              {catalogGames.map((game) => {
                const catalogNumber = String(
                  GAME_PROJECTS.findIndex((item) => item.id === game.id) + 1
                ).padStart(2, '0');
                return (
                  <article
                    key={game.id}
                    className="group grid grid-cols-1 items-center gap-5 p-6 transition-colors hover:bg-white/[0.025] lg:grid-cols-12"
                  >
                    <div className="lg:col-span-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs tabular-nums text-[#EFE5CF]/75">
                          {catalogNumber}
                        </span>
                        <h3 className="font-display text-2xl font-medium text-[#F4F5F8] transition-colors group-hover:text-[#EFE5CF]">
                          {game.title}
                        </h3>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[#8E96A6]">
                        {game.subtitle}
                      </p>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-sm leading-relaxed text-[#A8B0BE]">
                        {game.summary}
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-[#757D8E]">
                        {game.stack}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:col-span-3 lg:justify-end">
                      {game.href && (
                        <a
                          href={game.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EFE5CF] transition-colors hover:text-white whitespace-nowrap"
                        >
                          <span>{game.ctaLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenDossier(game.id)}
                        aria-label={`Open dossier for ${game.title}`}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#F4F5F8] transition-colors hover:border-[#EFE5CF] hover:text-[#EFE5CF] whitespace-nowrap cursor-pointer"
                      >
                        <span>Dossier</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
