/*
  Public account badges, separate from Nearside's cryptographic contact
  verification. Badge writes are restricted to accounts explicitly inserted
  into app_badge_admins by the database owner (never client metadata).
*/

CREATE TABLE IF NOT EXISTS public.app_badge_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profile_badges (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_key text NOT NULL CHECK (badge_key IN ('verified', 'premium', 'developer', 'founder', 'staff')),
  granted_by uuid NOT NULL REFERENCES auth.users(id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_key)
);

ALTER TABLE public.app_badge_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_badges ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.app_badge_admins FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.profile_badges FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profile_badges TO authenticated;

DROP POLICY IF EXISTS profile_badges_read_connected ON public.profile_badges;
CREATE POLICY profile_badges_read_connected ON public.profile_badges
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.friendships f
      WHERE f.status = 'accepted'
        AND (
          (f.requester_id = (SELECT auth.uid()) AND f.addressee_id = profile_badges.user_id)
          OR (f.addressee_id = (SELECT auth.uid()) AND f.requester_id = profile_badges.user_id)
        )
    )
  );

CREATE OR REPLACE FUNCTION public.is_badge_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.app_badge_admins a
    WHERE a.user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_badge_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_badge_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.grant_profile_badge(target_user uuid, badge text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_badge_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  IF badge NOT IN ('verified', 'premium', 'developer', 'founder', 'staff') THEN
    RAISE EXCEPTION 'invalid badge';
  END IF;
  INSERT INTO public.profile_badges (user_id, badge_key, granted_by)
  VALUES (target_user, badge, (SELECT auth.uid()))
  ON CONFLICT (user_id, badge_key) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_profile_badge(target_user uuid, badge text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_badge_admin() THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.profile_badges
  WHERE user_id = target_user AND badge_key = badge;
END;
$$;

REVOKE ALL ON FUNCTION public.grant_profile_badge(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.revoke_profile_badge(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grant_profile_badge(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_profile_badge(uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
