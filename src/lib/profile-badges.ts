import { supabase } from './supabase';
import type { ProfileBadgeKind } from '../components/ProfileBadges';

/** Read public marks for a connected account. This is intentionally separate
 * from the sealed profile blob: the server can authorize and display marks
 * without learning a person's name, bio or avatar. */
export async function loadProfileBadges(userId: string): Promise<ProfileBadgeKind[]> {
  const { data, error } = await supabase
    .from('profile_badges')
    .select('badge_key')
    .eq('user_id', userId);
  if (error) throw error;
  const allowed: ProfileBadgeKind[] = ['verified', 'premium', 'developer', 'founder', 'staff'];
  return (data ?? [])
    .map((row) => row.badge_key as ProfileBadgeKind)
    .filter((badge) => allowed.includes(badge));
}
