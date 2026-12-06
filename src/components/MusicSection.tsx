import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import {
  ARTIST_CREDITS,
  ARTIST_METRICS,
  MUSIC_TRACKS,
} from '../lib/portfolioData';
import { PORTFOLIO_IMAGES } from '../lib/portfolioImages';
import { startTrackPreview, stopTrackPreview } from '../lib/audioEngine';
import { HarmonicOrbitCanvas } from './HarmonicOrbitCanvas';
import { SpatialTiltCard } from './SpatialTiltCard';

export function MusicSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [studioImgFailed, setStudioImgFailed] = useState(false);

  const track = MUSIC_TRACKS[selectedIdx] ?? MUSIC_TRACKS[0];

  useEffect(() => {
    return () => {
      stopTrackPreview();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopTrackPreview();
      setIsPlaying(false);
    } else {
      startTrackPreview(track.rootHz, track.bpm, track.seed);
      setIsPlaying(true);
    }
  };

  const handleSelectTrack = (idx: number, autoplay = false) => {
    const clamped = (idx + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const nextTrack = MUSIC_TRACKS[clamped];
    setSelectedIdx(clamped);
    if (isPlaying || autoplay) {
      startTrackPreview(nextTrack.rootHz, nextTrack.bpm, nextTrack.seed);
      setIsPlaying(true);
    }
  };

  return (
    <section
      id="music"
      aria-labelledby="music-heading"
      className="border-t border-white/[0.08] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#EFE5CF]">
              06 · Sonic Practice · Trey Michaels
            </p>
            <h2
              id="music-heading"
              className="mt-3 font-display text-4xl font-medium tracking-[0.04em] text-[#F4F5F8] sm:text-5xl [text-wrap:balance]"
            >
              Music
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#949BA8] sm:text-base">
              The music is released as{' '}
              <em className="text-[#F4F5F8]">Trey Michaels</em>: future garage,
              IDM and downtempo with sub-bass under nostalgic, cybernetic air.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#949BA8]">
            <a
              href="https://open.spotify.com/artist/6z64Nyr3o6Yqb0U34kz7Tj"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#EFE5CF]"
            >
              <span>Spotify</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://music.apple.com/us/artist/trey-michaels/1490316339"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#EFE5CF]"
            >
              <span>Apple Music</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.youtube.com/channel/UC7VHIQhcXZQLDORj4POxNCg"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#EFE5CF]"
            >
              <span>YouTube</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Interactive Signal Console + 12-Track List */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Nocturnal Studio Backdrop + Real-Time 3D Harmonic Orbit Sculpture */}
          <SpatialTiltCard
            maxTilt={3.0}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#0A0B10] lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3 text-[11px] font-mono text-[#949BA8]">
              <span>Signal {track.index} / 12</span>
              <span className="tabular-nums text-[#EFE5CF]">
                {track.bpm} BPM · {isPlaying ? 'Playing Preview' : 'Standby'}
              </span>
            </div>

            <div className="relative h-64 w-full overflow-hidden bg-[#06070B] sm:h-72">
              {!studioImgFailed && (
                <img
                  src={PORTFOLIO_IMAGES.treyStudio.src}
                  alt={PORTFOLIO_IMAGES.treyStudio.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setStudioImgFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06070B]/70 via-[#06070B]/40 to-[#0A0B10]"
              />
              <div className="relative z-10 h-full w-full">
                <HarmonicOrbitCanvas
                  seed={track.seed}
                  bpm={track.bpm}
                  isPlaying={isPlaying}
                  palette={track.palette}
                  title={track.title}
                />
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-2xl font-medium text-[#F4F5F8]">
                    {track.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#949BA8]">
                    Harmonic synth preview ·{' '}
                    <a
                      href={track.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#EFE5CF] underline-offset-4 hover:underline"
                    >
                      Full track on Spotify
                    </a>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(selectedIdx - 1)}
                    aria-label="Previous track"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-[#949BA8] transition-colors hover:border-white/30 hover:text-[#F4F5F8] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={
                      isPlaying
                        ? `Pause synth preview of ${track.title}`
                        : `Play synth preview of ${track.title}`
                    }
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F5F8] text-[#050507] transition-colors hover:bg-[#EFE5CF] cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTrack(selectedIdx + 1)}
                    aria-label="Next track"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-[#949BA8] transition-colors hover:border-white/30 hover:text-[#F4F5F8] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 border-t border-white/[0.08] pt-3.5 text-[11px] text-[#7D8596]">
                Real-time 3D harmonic orbital sculpture driven by each single’s tempo and pitch root.
              </p>
            </div>
          </SpatialTiltCard>

          {/* Right: 12 Singles Interactive Tracklist */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0B10] p-4 sm:p-6 lg:col-span-7">
            <ol
              className="divide-y divide-white/[0.06]"
              aria-label="Trey Michaels singles"
            >
              {MUSIC_TRACKS.map((item, idx) => {
                const active = idx === selectedIdx;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectTrack(idx, true)}
                      aria-pressed={active}
                      className={`flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.07] text-[#F4F5F8]'
                          : 'text-[#949BA8] hover:bg-white/[0.03] hover:text-[#F4F5F8]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            active ? 'text-[#EFE5CF]' : 'text-[#6A7182]'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span className="truncate text-sm font-medium">
                          {item.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums">
                        {active && isPlaying && (
                          <span className="text-[10px] text-[#EFE5CF]">Playing</span>
                        )}
                        <span className="text-[#7D8596]">{item.duration}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Artist Profile Monograph */}
        <article className="mt-12 rounded-2xl border border-white/10 bg-[#0A0B10] p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] text-[#949BA8]">
                The artist · Minneapolis / Chicago · also{' '}
                <code className="text-[#EFE5CF]">trey michaels</code> ·{' '}
                <code className="text-[#EFE5CF]">beatsbytrey</code>
              </p>
              <h3 className="mt-2 font-display text-3xl font-medium text-[#F4F5F8] sm:text-4xl">
                Trey Michaels
              </h3>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#E3E7F0]">
                Producer, electronic artist, web designer and indie game
                developer. One ear for pacing, four outputs: a track, a page, an
                interface, a level.
              </p>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#949BA8]">
                <p>
                  Trey first surfaced in the blog era of the early 2010s. As
                  founder of the tastemaker site n3wschool.com he championed
                  SoundCloud- and Tumblr-era talent while building a production
                  discography that ran from cult underground staples to
                  mainstream names. “Alone Again” (feat. Rich Hil) became the
                  cult classic, past a million plays across Spotify and YouTube.
                </p>
                <p>
                  In the 2020s the sound turned atmospheric: future garage, IDM,
                  downtempo and house, intricate percussion and sub-bass under
                  nostalgic, cybernetic air. After the 2023 album{' '}
                  <em className="text-[#F4F5F8]">duality</em> came{' '}
                  <em className="text-[#F4F5F8]">DIGITAL DREAMS</em>, a 33-track
                  opus, alongside minimalist web experiences through pnthr.xyz
                  and first-person games built from the level up.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <dl className="grid grid-cols-2 gap-5">
                {ARTIST_METRICS.map((m) => (
                  <div key={m.label}>
                    <dt className="font-mono text-2xl font-medium tabular-nums text-[#F4F5F8]">
                      {m.value}
                    </dt>
                    <dd className="mt-1 text-xs text-[#949BA8]">{m.label}</dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-white/[0.08] pt-5">
                <p className="text-xs font-medium text-[#F4F5F8]">
                  Production &amp; collaboration
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#949BA8]">
                  {ARTIST_CREDITS.join(' · ')}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#7D8596]">
                  Followed by Interscope, Lady Gaga and Tinashe; praised live on
                  Twitch by TeamSESH producer Drip-133.
                </p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
