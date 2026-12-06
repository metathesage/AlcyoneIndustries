import { useState } from 'react';
import { Download, RotateCcw, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import type { LogoMode, PointerFieldMode, SplashSettings } from '../lib/brandAssets';

interface SplashDockProps {
  logoMode: LogoMode;
  pointerMode: PointerFieldMode;
  settings: SplashSettings;
  canExport: boolean;
  exportStatus: 'idle' | 'exported';
  onLogoModeChange: (mode: LogoMode) => void;
  onPointerModeChange: (mode: PointerFieldMode) => void;
  onSettingsChange: (patch: Partial<SplashSettings>) => void;
  onReplay: () => void;
  onExportHtml: () => void;
}

const POINTER_OPTIONS: { id: PointerFieldMode; label: string }[] = [
  { id: 'repel', label: 'Repel' },
  { id: 'attract', label: 'Attract' },
  { id: 'orbit', label: 'Orbit' },
];

export function SplashDock({
  logoMode,
  pointerMode,
  settings,
  canExport,
  exportStatus,
  onLogoModeChange,
  onPointerModeChange,
  onSettingsChange,
  onReplay,
  onExportHtml,
}: SplashDockProps) {
  const [tuneOpen, setTuneOpen] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-3 px-4 sm:bottom-6">
      {/* Collapsible fine-tuning popover */}
      {tuneOpen && (
        <section
          aria-label="Splash physics and display settings"
          className="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/14 bg-[#0B0C10]/96 p-5 text-sm shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-medium tracking-[0.06em] text-[#F4F5F8]">
              Motion &amp; Halftone Settings
            </h2>
            <button
              type="button"
              onClick={() => setTuneOpen(false)}
              aria-label="Close settings"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#949BA8] transition-colors hover:bg-white/10 hover:text-[#F4F5F8] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Pointer field selector for mobile viewports */}
            <div className="sm:hidden">
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#949BA8]">
                <span>Pointer Field</span>
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/[0.04] p-1">
                {POINTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onPointerModeChange(opt.id)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      pointerMode === opt.id
                        ? 'bg-white/15 text-[#F4F5F8]'
                        : 'text-[#949BA8] hover:text-[#F4F5F8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="dot-scale-slider" className="text-[#949BA8]">
                  Dot Scale
                </label>
                <span className="font-mono tabular-nums text-[#F4F5F8]">
                  {settings.dotScale.toFixed(2)}×
                </span>
              </div>
              <input
                id="dot-scale-slider"
                type="range"
                min="0.65"
                max="1.45"
                step="0.05"
                value={settings.dotScale}
                onChange={(e) =>
                  onSettingsChange({ dotScale: Number(e.target.value) })
                }
                className="alcyone-range w-full"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="field-radius-slider" className="text-[#949BA8]">
                  Gravity Radius
                </label>
                <span className="font-mono tabular-nums text-[#F4F5F8]">
                  {Math.round(settings.fieldRadius)} px
                </span>
              </div>
              <input
                id="field-radius-slider"
                type="range"
                min="75"
                max="260"
                step="5"
                value={settings.fieldRadius}
                onChange={(e) =>
                  onSettingsChange({ fieldRadius: Number(e.target.value) })
                }
                className="alcyone-range w-full"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="shimmer-slider" className="text-[#949BA8]">
                  Starlight Shimmer
                </label>
                <span className="font-mono tabular-nums text-[#F4F5F8]">
                  {Math.round(settings.shimmer * 100)}%
                </span>
              </div>
              <input
                id="shimmer-slider"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.shimmer}
                onChange={(e) =>
                  onSettingsChange({ shimmer: Number(e.target.value) })
                }
                className="alcyone-range w-full"
              />
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3">
              <span className="text-xs text-[#949BA8]">Auto Morph Cycle</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoMorph}
                onClick={() =>
                  onSettingsChange({ autoMorph: !settings.autoMorph })
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  settings.autoMorph
                    ? 'bg-[#EFE5CF] text-[#050507]'
                    : 'border border-white/15 bg-white/[0.04] text-[#949BA8] hover:text-[#F4F5F8]'
                }`}
              >
                {settings.autoMorph ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-[#949BA8]">Harmonic Sound</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                onClick={() =>
                  onSettingsChange({ soundEnabled: !settings.soundEnabled })
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  settings.soundEnabled
                    ? 'bg-[#EFE5CF] text-[#050507]'
                    : 'border border-white/15 bg-white/[0.04] text-[#949BA8] hover:text-[#F4F5F8]'
                }`}
              >
                {settings.soundEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>Muted</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Primary quiet floating control dock */}
      <div
        role="toolbar"
        aria-label="Interactive splash controls"
        className="pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-white/14 bg-[#0B0C10]/94 p-1 sm:p-1.5 shadow-xl"
      >
        {/* Logo mode switcher */}
        <div className="flex items-center gap-0.5 rounded-full bg-white/[0.04] p-0.5">
          <button
            type="button"
            onClick={() => onLogoModeChange('orbital')}
            aria-pressed={logoMode === 'orbital'}
            className={`min-h-[36px] rounded-full px-3 sm:px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF] ${
              logoMode === 'orbital'
                ? 'bg-[#F4F5F8] text-[#050507]'
                : 'text-[#949BA8] hover:text-[#F4F5F8]'
            }`}
          >
            Orbital
          </button>
          <button
            type="button"
            onClick={() => onLogoModeChange('mark')}
            aria-pressed={logoMode === 'mark'}
            className={`min-h-[36px] rounded-full px-3 sm:px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF] ${
              logoMode === 'mark'
                ? 'bg-[#F4F5F8] text-[#050507]'
                : 'text-[#949BA8] hover:text-[#F4F5F8]'
            }`}
          >
            <span className="sm:hidden">Mark</span>
            <span className="hidden sm:inline">Star Mark</span>
          </button>
        </div>

        {/* Pointer field controls (desktop/tablet) */}
        <div
          aria-hidden="true"
          className="mx-1 hidden h-4 w-px bg-white/12 sm:block"
        />
        <div className="hidden items-center gap-0.5 sm:flex">
          {POINTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPointerModeChange(opt.id)}
              aria-pressed={pointerMode === opt.id}
              className={`min-h-[36px] rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF] ${
                pointerMode === opt.id
                  ? 'bg-white/14 text-[#F4F5F8]'
                  : 'text-[#949BA8] hover:text-[#F4F5F8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div aria-hidden="true" className="mx-0.5 sm:mx-1 h-4 w-px bg-white/12" />

        {/* Replay intro */}
        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay intro animation"
          title="Replay intro (R)"
          className="flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-full px-2 sm:px-2.5 text-xs font-medium text-[#949BA8] transition-colors hover:bg-white/[0.08] hover:text-[#F4F5F8] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Replay</span>
        </button>

        {/* Tune settings popover toggle */}
        <button
          type="button"
          onClick={() => setTuneOpen((v) => !v)}
          aria-expanded={tuneOpen}
          aria-label="Tune animation settings"
          className={`flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-full px-2 sm:px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF] ${
            tuneOpen
              ? 'bg-white/14 text-[#F4F5F8]'
              : 'text-[#949BA8] hover:bg-white/[0.08] hover:text-[#F4F5F8]'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Tune</span>
        </button>

        {/* Export standalone HTML */}
        <button
          type="button"
          onClick={onExportHtml}
          disabled={!canExport}
          data-export-status={exportStatus}
          className="flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#EFE5CF]/30 bg-[#EFE5CF]/10 px-3 sm:px-3.5 py-1.5 text-xs font-medium text-[#EFE5CF] transition-colors hover:bg-[#EFE5CF] hover:text-[#050507] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EFE5CF]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>
            {exportStatus === 'exported' ? (
              'Saved'
            ) : (
              <>
                <span className="sm:hidden">HTML</span>
                <span className="hidden sm:inline">Export HTML</span>
              </>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
