-- Create a SECURITY DEFINER function to handle organization creation
-- This function bypasses RLS and can be called by authenticated users

CREATE OR REPLACE FUNCTION public.create_organization_with_admin(
  _org_name TEXT,
  _subdomain TEXT,
  _user_id UUID
)
RETURNS UUID
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _org_id UUID;
BEGIN
  -- Insert the organization
  INSERT INTO public.organizations (name, subdomain)
  VALUES (_org_name, _subdomain)
  RETURNING id INTO _org_id;
  
  -- Assign the user as admin
  INSERT INTO public.user_roles (user_id, organization_id, role)
  VALUES (_user_id, _org_id, 'admin');
  
  RETURN _org_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.create_organization_with_admin TO authenticated;
