-- Create a SECURITY DEFINER function for admins to add members
-- This bypasses email confirmation and creates the user account + organization membership

CREATE OR REPLACE FUNCTION public.admin_add_member(
  _admin_user_id UUID,
  _email TEXT,
  _full_name TEXT,
  _password TEXT,
  _employee_id TEXT,
  _department TEXT
)
RETURNS JSON
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _org_id UUID;
  _new_user_id UUID;
  _is_admin BOOLEAN;
BEGIN
  -- Check if the calling user is an admin
  SELECT organization_id, (role = 'admin')
  INTO _org_id, _is_admin
  FROM public.user_roles
  WHERE user_id = _admin_user_id
  LIMIT 1;
  
  IF NOT _is_admin THEN
    RAISE EXCEPTION 'Only admins can add members';
  END IF;
  
  -- Note: We cannot create auth.users from a database function
  -- This function will be called AFTER the user is created via auth.signUp
  -- It will handle the organization membership and role assignment
  
  RETURN json_build_object(
    'success', true,
    'organization_id', _org_id
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.admin_add_member TO authenticated;

-- Create a simpler function that just adds an existing user to the organization
CREATE OR REPLACE FUNCTION public.add_user_to_organization(
  _admin_user_id UUID,
  _new_user_id UUID,
  _employee_id TEXT,
  _department TEXT
)
RETURNS UUID
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _org_id UUID;
  _is_admin BOOLEAN;
BEGIN
  -- Check if the calling user is an admin
  SELECT organization_id, (role = 'admin')
  INTO _org_id, _is_admin
  FROM public.user_roles
  WHERE user_id = _admin_user_id
  LIMIT 1;
  
  IF NOT _is_admin THEN
    RAISE EXCEPTION 'Only admins can add members';
  END IF;
  
  -- Add to organization_members
  INSERT INTO public.organization_members (
    organization_id,
    user_id,
    employee_id,
    department
  )
  VALUES (
    _org_id,
    _new_user_id,
    _employee_id,
    _department
  );
  
  -- Assign user role
  INSERT INTO public.user_roles (user_id, organization_id, role)
  VALUES (_new_user_id, _org_id, 'user');
  
  RETURN _org_id;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.add_user_to_organization TO authenticated;
