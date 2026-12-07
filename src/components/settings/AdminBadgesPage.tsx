import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../hooks/useToast';
import type { ProfileBadgeKind } from '../ProfileBadges';

const BADGES: { value: ProfileBadgeKind; label: string }[] = [
  { value: 'verified', label: 'Verificado' },
  { value: 'premium', label: 'Premium' },
  { value: 'developer', label: 'Desarrollador' },
  { value: 'founder', label: 'Fundador' },
  { value: 'staff', label: 'Staff' },
];

export function AdminBadgesPage() {
  const [userId, setUserId] = useState('');
  const [badge, setBadge] = useState<ProfileBadgeKind>('verified');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function changeBadge(action: 'grant_profile_badge' | 'revoke_profile_badge') {
    const id = userId.trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      toast.error('Introduce un UUID válido de usuario.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.rpc(action, { target_user: id, badge });
      if (error) throw error;
      toast.success(action === 'grant_profile_badge' ? 'Insignia otorgada.' : 'Insignia retirada.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo actualizar la insignia.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-meta text-muted">
        Administra las insignias públicas de una cuenta. El servidor comprueba tus permisos antes de cada cambio.
      </p>
      <label className="block">
        <span className="text-meta font-medium text-muted">UUID de la cuenta</span>
        <input
          className="input w-full mt-1 bg-base-200/50 border border-hairline"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          autoCapitalize="none"
          spellCheck={false}
        />
      </label>
      <label className="block">
        <span className="text-meta font-medium text-muted">Insignia</span>
        <select
          className="select w-full mt-1 bg-base-200/50 border border-hairline"
          value={badge}
          onChange={(event) => setBadge(event.target.value as ProfileBadgeKind)}
        >
          {BADGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <div className="flex gap-2">
        <button className="btn btn-primary flex-1" disabled={busy || !userId.trim()} onClick={() => void changeBadge('grant_profile_badge')}>
          Otorgar
        </button>
        <button className="btn btn-outline flex-1" disabled={busy || !userId.trim()} onClick={() => void changeBadge('revoke_profile_badge')}>
          Retirar
        </button>
      </div>
    </div>
  );
}
