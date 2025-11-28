-- Simplify RLS policies to ensure visibility

-- 1. Profiles: Allow any authenticated user to view basic profile info (name, email)
-- This avoids complex joins that might fail due to RLS recursion or missing data
DROP POLICY IF EXISTS "Users can view org member profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT
  USING (auth.role() = 'authenticated');

-- 2. Organization Members: Ensure admins can definitely see all members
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

-- 3. Ensure the admin is definitely in the organization_members table (run backfill again just in case)
INSERT INTO public.organization_members (organization_id, user_id, department)
SELECT organization_id, user_id, 'Administration'
FROM public.user_roles
WHERE role = 'admin'
AND NOT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_members.organization_id = user_roles.organization_id
    AND organization_members.user_id = user_roles.user_id
);
