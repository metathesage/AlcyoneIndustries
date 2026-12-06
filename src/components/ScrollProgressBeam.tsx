import { useEffect, useRef } from 'react';

export function ScrollProgressBeam() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const update = () => {
      const el = barRef.current;
      if (!el) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/[0.04]"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#8DA7D8] via-[#EFE5CF] to-[#F4F5F8] will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

const MARQUEE_ITEMS = [
  'Alcyone Industries',
  'η Tauri · 440 Light-Years',
  'On-Chain Intelligence',
  'Real-Time 3D & WebGL',
  'Browser Worlds',
  'Sonic Architecture',
  'Security Research',
  'Open Source Pipelines',
];

export function StudioMarquee() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/[0.08] bg-[#07080C] py-3.5 select-none"
    >
      <div className="alcyone-marquee-track items-center gap-8 text-[11px] font-mono tracking-[0.18em] text-[#858D9D]">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 pr-8">
            {MARQUEE_ITEMS.map((item) => (
              <span key={`${dup}-${item}`} className="flex items-center gap-8 whitespace-nowrap">
                <span className="transition-colors hover:text-[#EFE5CF]">{item}</span>
                <span className="text-[#EFE5CF]/40">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
