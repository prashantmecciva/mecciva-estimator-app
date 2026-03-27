export function MeccivaLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,4 60,18 60,46 32,60 4,46 4,18" fill="#0B1628" stroke="#00D4FF" strokeWidth="3" />
      <path d="M18 44V20L26 36L32 24L38 36L46 20V44" stroke="#00D4FF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function MeccivaBrand({ showTagline = false }: { showTagline?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <MeccivaLogo size={36} />
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-white font-syne font-bold text-lg tracking-wide">MECCIVA</span>
          <span className="text-teal font-syne font-bold text-sm">INFOTECH</span>
        </div>
        {showTagline && (
          <p className="text-lgray text-[10px] font-dm">Build Smarter. Quote Faster. Win More.</p>
        )}
      </div>
    </div>
  );
}
