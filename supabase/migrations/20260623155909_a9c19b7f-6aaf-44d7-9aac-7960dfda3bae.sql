
-- 1) Storage RLS for product-images bucket
DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "product_images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "product_images_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "product_images_admin_delete" ON storage.objects;

CREATE POLICY "product_images_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'product-images');

CREATE POLICY "product_images_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "product_images_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "product_images_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'));

-- 2) Lock down SECURITY DEFINER functions: revoke public/anon EXECUTE
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.claim_admin_if_none() FROM PUBLIC, anon;
-- 'authenticated' retains EXECUTE on has_role (required by RLS policy expressions)
-- and on claim_admin_if_none (bootstrap RPC called from the admin route).

-- 3) Explicit restrictive INSERT policy on orders: customer self-insert via client is forbidden.
-- Order creation runs server-side with the service role (bypasses RLS), so no customer-facing INSERT path is allowed.
DROP POLICY IF EXISTS "Block client order inserts" ON public.orders;
CREATE POLICY "Block client order inserts" ON public.orders
  AS RESTRICTIVE
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4) Explicit restrictive INSERT policy on user_roles: only admins may insert roles.
-- (Permissive "Admins manage roles" already covers this; the restrictive policy hardens against future permissive policies.)
DROP POLICY IF EXISTS "Block self role escalation" ON public.user_roles;
CREATE POLICY "Block self role escalation" ON public.user_roles
  AS RESTRICTIVE
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
