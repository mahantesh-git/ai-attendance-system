-- Fix infinite recursion in user_roles RLS policy
-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can view roles in their organizations" ON public.user_roles;

-- Create a new policy that doesn't cause recursion
-- Users can view their own roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid());

-- Admins can view all roles in their organization (using the SECURITY DEFINER function)
CREATE POLICY "Admins can view org roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), organization_id, 'admin'));
