import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import type { DossierEntry } from '../lib/portfolioData';

interface DossierDrawerProps {
  dossiers: DossierEntry[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function DossierDrawer({
  dossiers,
  activeId,
  onSelect,
  onClose,
}: DossierDrawerProps) {
  const index = activeId ? dossiers.findIndex((d) => d.id === activeId) : -1;
  const active = index >= 0 ? dossiers[index] : null;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        const next = dossiers[(index + 1) % dossiers.length];
        if (next) onSelect(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev = dossiers[(index - 1 + dossiers.length) % dossiers.length];
        if (prev) onSelect(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, dossiers, index, onClose, onSelect]);

  if (!active) return null;

  const prevDossier = dossiers[(index - 1 + dossiers.length) % dossiers.length];
  const nextDossier = dossiers[(index + 1) % dossiers.length];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-white/12 bg-[#08090D] p-6 sm:p-8">
        <div>
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <p className="font-mono text-xs text-[#EFE5CF]">
              Dossier {String(index + 1).padStart(2, '0')} / {String(dossiers.length).padStart(2, '0')} · {active.section}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dossier"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-[#949BA8] transition-colors hover:border-white/30 hover:text-[#F4F5F8] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6">
            <p className="text-xs text-[#949BA8]">{active.subtitle}</p>
            <h2
              id="dossier-title"
              className="mt-1.5 font-display text-3xl font-medium text-[#F4F5F8] sm:text-4xl"
            >
              {active.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#D0D5E0]">
              {active.summary}
            </p>
          </div>

          <div className="mt-7 border-t border-white/[0.08] pt-6">
            <h3 className="text-xs font-medium tracking-[0.08em] text-[#EFE5CF]">
              Key Highlights
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#949BA8]">
              {active.highlights.map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="text-[#EFE5CF]">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 border-t border-white/[0.08] pt-6">
            <h3 className="text-xs font-medium tracking-[0.08em] text-[#EFE5CF]">
              Architecture &amp; Stack
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#949BA8]">
              {active.architecture}
            </p>
            <p className="mt-4 font-mono text-xs text-[#7C8392]">{active.stack}</p>
          </div>
        </div>

        <div className="mt-8 space-y-4 border-t border-white/[0.08] pt-6">
          {active.href && (
            <a
              href={active.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F4F5F8] px-5 py-3 text-xs font-medium text-[#050507] transition-colors hover:bg-[#EFE5CF]"
            >
              <span>{active.ctaLabel ?? 'Launch Project'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          <div className="flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => prevDossier && onSelect(prevDossier.id)}
              className="inline-flex items-center gap-1.5 text-[#949BA8] transition-colors hover:text-[#F4F5F8] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="truncate max-w-[160px]">{prevDossier?.title}</span>
            </button>
            <button
              type="button"
              onClick={() => nextDossier && onSelect(nextDossier.id)}
              className="inline-flex items-center gap-1.5 text-[#949BA8] transition-colors hover:text-[#F4F5F8] cursor-pointer"
            >
              <span className="truncate max-w-[160px]">{nextDossier?.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
