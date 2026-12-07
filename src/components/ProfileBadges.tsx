import { BadgeCheck, Code2, Crown, ShieldCheck, Sparkles } from 'lucide-react';

export type ProfileBadgeKind = 'verified' | 'premium' | 'developer' | 'founder' | 'staff';

const BADGES: Record<ProfileBadgeKind, { label: string; className: string; Icon: typeof BadgeCheck }> = {
  verified: { label: 'Verified', className: 'bg-[#1877f2] text-white', Icon: BadgeCheck },
  premium: { label: 'Premium', className: 'bg-violet-600 text-white', Icon: Crown },
  developer: { label: 'Developer', className: 'bg-emerald-600 text-white', Icon: Code2 },
  founder: { label: 'Founder', className: 'bg-amber-500 text-white', Icon: Sparkles },
  staff: { label: 'Staff', className: 'bg-pink-600 text-white', Icon: ShieldCheck },
};

interface ProfileBadgesProps {
  badges?: ProfileBadgeKind[];
  size?: 'sm' | 'md';
}

/** Public role marks. These are separate from the cryptographic contact-verification state. */
export function ProfileBadges({ badges = [], size = 'sm' }: ProfileBadgesProps) {
  if (badges.length === 0) return null;
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3 h-3';
  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle" aria-label="Profile badges">
      {badges.map((kind) => {
        const badge = BADGES[kind];
        if (!badge) return null;
        const Icon = badge.Icon;
        return (
          <span
            key={kind}
            title={badge.label}
            aria-label={badge.label}
            className={`inline-flex items-center justify-center rounded-full ${badge.className} ${size === 'md' ? 'h-5 px-1.5' : 'h-4 w-4'}`}
          >
            <Icon className={iconSize} aria-hidden="true" />
          </span>
        );
      })}
    </span>
  );
}
