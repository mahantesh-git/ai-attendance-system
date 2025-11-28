-- Update the create_organization_with_admin function to also add the admin to organization_members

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
  
  -- Assign the user as admin in user_roles
  INSERT INTO public.user_roles (user_id, organization_id, role)
  VALUES (_user_id, _org_id, 'admin');

  -- Add the user to organization_members
  INSERT INTO public.organization_members (organization_id, user_id, department)
  VALUES (_org_id, _user_id, 'Administration');
  
  RETURN _org_id;
END;
$$;
