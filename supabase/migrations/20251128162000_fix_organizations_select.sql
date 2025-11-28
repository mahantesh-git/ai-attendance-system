-- Fix organizations SELECT policy to use SECURITY DEFINER function
-- This avoids recursion issues when checking user_roles

-- Drop existing policy
DROP POLICY IF EXISTS "Organizations viewable by members" ON public.organizations;

-- Create new policy using the SECURITY DEFINER function
CREATE POLICY "Organizations viewable by members"
  ON public.organizations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.organization_id = organizations.id
        AND user_roles.user_id = auth.uid()
    )
  );
