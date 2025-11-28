-- Fix organizations INSERT policy to allow authenticated users to create organizations
DROP POLICY IF EXISTS "Anyone can create organization" ON public.organizations;

CREATE POLICY "Authenticated users can create organization"
  ON public.organizations FOR INSERT
  TO authenticated
  WITH CHECK (true);
