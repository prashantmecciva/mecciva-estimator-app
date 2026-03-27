interface ToggleChipProps {
  label: string;
  hint?: string;
  active: boolean;
  onToggle: () => void;
}

export function ToggleChip({ label, hint, active, onToggle }: ToggleChipProps) {
  return (
    <button
      onClick={onToggle}
      className={`
        px-3 py-2 rounded-lg text-xs font-dm border transition-all duration-200
        ${active
          ? 'bg-teal/15 border-teal text-teal'
          : 'bg-surface border-dgray text-lgray hover:border-lgray'
        }
      `}
    >
      <span className="font-medium">{label}</span>
      {hint && <span className="block text-[10px] opacity-70 mt-0.5">{hint}</span>}
    </button>
  );
}
