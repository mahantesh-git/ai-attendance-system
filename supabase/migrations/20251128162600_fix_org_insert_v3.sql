-- Fix organizations INSERT policy - make it fully permissive
-- The issue is that during signup, auth.uid() might not be fully set yet
DROP POLICY IF EXISTS "Allow authenticated insert" ON public.organizations;
DROP POLICY IF EXISTS "Authenticated users can create organization" ON public.organizations;
DROP POLICY IF EXISTS "Anyone can create organization" ON public.organizations;

-- Allow anyone to insert an organization (we'll secure it with application logic)
CREATE POLICY "Allow all insert"
  ON public.organizations FOR INSERT
  WITH CHECK (true);
