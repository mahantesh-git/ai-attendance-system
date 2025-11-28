-- Fix organizations INSERT policy - make it more permissive
DROP POLICY IF EXISTS "Authenticated users can create organization" ON public.organizations;
DROP POLICY IF EXISTS "Anyone can create organization" ON public.organizations;

-- Allow any authenticated user to insert an organization
CREATE POLICY "Allow authenticated insert"
  ON public.organizations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
