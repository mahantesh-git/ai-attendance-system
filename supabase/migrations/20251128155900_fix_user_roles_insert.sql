-- Fix RLS policies to allow organization creation flow

-- Allow users to insert their own role when creating an organization
CREATE POLICY "Users can insert their own role"
  ON public.user_roles FOR INSERT
  WITH CHECK (user_id = auth.uid());
