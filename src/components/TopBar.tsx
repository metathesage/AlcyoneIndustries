interface TopBarProps {
  activeSection: string;
  onBrandClick: () => void;
  onOpenDossiers: () => void;
}

const NAV_ITEMS = [
  { id: 'pnthr', label: 'PNTHR', href: '#pnthr' },
  { id: 'games', label: 'Games', href: '#games' },
  { id: 'tools', label: 'Workshop', href: '#tools' },
  { id: 'music', label: 'Music', href: '#music' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function TopBar({
  activeSection,
  onBrandClick,
  onOpenDossiers,
}: TopBarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#050507]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={onBrandClick}
          className="font-display text-xl sm:text-2xl font-medium tracking-[0.12em] text-[#F4F5F8] transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFE5CF] whitespace-nowrap shrink-0"
        >
          Alcyone Industries
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#949BA8]"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFE5CF] ${
                  isCurrent ? 'text-[#F4F5F8]' : 'hover:text-[#F4F5F8]'
                }`}
              >
                {item.label}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-[#EFE5CF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenDossiers}
            className="rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#F4F5F8] transition-colors duration-200 hover:border-[#F4F5F8] hover:bg-[#F4F5F8] hover:text-[#050507] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EFE5CF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Dossiers
          </button>
        </div>
      </div>
    </header>
  );
}
