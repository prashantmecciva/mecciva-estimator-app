import type { Status, TierBadge } from '../../types';

const statusColors: Record<Status, string> = {
  DRAFT: 'bg-dgray text-white',
  SENT: 'bg-amber text-navy',
  ACCEPTED: 'bg-green text-navy',
  REJECTED: 'bg-red text-white',
};

const tierConfig: Record<TierBadge, { emoji: string; label: string; className: string }> = {
  STARTER: { emoji: '🔧', label: 'STARTER BUILD', className: 'bg-dgray text-white' },
  PRO: { emoji: '⚡', label: 'PRO BUILD', className: 'bg-teal text-navy' },
  ELITE: { emoji: '🏆', label: 'ELITE BUILD', className: 'bg-amber text-navy' },
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${statusColors[status]}`}>
      {status}
    </span>
  );
}

export function TierBadgeDisplay({ tier }: { tier: TierBadge }) {
  const config = tierConfig[tier];
  return (
    <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold ${config.className}`}>
      {config.emoji} {config.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    ADMIN: 'bg-amber text-navy',
    ESTIMATOR: 'bg-teal text-navy',
    CLIENT: 'bg-green text-navy',
    END_USER: 'bg-dgray text-white',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${colors[role] || colors.END_USER}`}>
      {role}
    </span>
  );
}
