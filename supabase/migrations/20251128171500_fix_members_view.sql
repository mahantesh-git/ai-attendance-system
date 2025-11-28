-- Fix organization_members SELECT policy to allow members to be viewed
DROP POLICY IF EXISTS "Members viewable by org members" ON public.organization_members;

CREATE POLICY "Members viewable by org members"
  ON public.organization_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_roles.organization_id = organization_members.organization_id
        AND user_roles.user_id = auth.uid()
    )
  );

-- Also ensure profiles can be read by authenticated users
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles in their org" ON public.profiles;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can view org member profiles"
  ON public.profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members om
      JOIN public.user_roles ur ON ur.organization_id = om.organization_id
      WHERE om.user_id = profiles.id
        AND ur.user_id = auth.uid()
    )
  );
