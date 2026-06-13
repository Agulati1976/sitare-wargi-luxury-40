CREATE OR REPLACE FUNCTION public.claim_admin_if_none()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count int;
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT count(*) INTO admin_count FROM public.user_roles WHERE role = 'admin';

  IF admin_count = 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (uid, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
    RETURN jsonb_build_object('ok', true, 'becameAdmin', true);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'becameAdmin', false,
    'isAdmin', public.has_role(uid, 'admin')
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_admin_if_none() FROM public;
GRANT EXECUTE ON FUNCTION public.claim_admin_if_none() TO authenticated;