-- Create a function to get organization members bypassing RLS
-- This resolves issues where RLS policies prevent viewing member list

CREATE OR REPLACE FUNCTION public.get_org_members()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _org_id UUID;
  _result JSON;
BEGIN
  -- Get the user's organization_id
  SELECT organization_id INTO _org_id
  FROM public.user_roles
  WHERE user_id = auth.uid()
  LIMIT 1;

  IF _org_id IS NULL THEN
    RETURN '[]'::json;
  END IF;

  SELECT json_agg(
    json_build_object(
      'id', om.id,
      'user_id', om.user_id,
      'employee_id', om.employee_id,
      'department', om.department,
      'is_active', om.is_active,
      'last_fingerprint_enrollment', om.last_fingerprint_enrollment,
      'profile', json_build_object(
        'full_name', COALESCE(p.full_name, 'Unknown'),
        'email', COALESCE(p.email, 'No Email')
      )
    ) ORDER BY om.created_at DESC
  ) INTO _result
  FROM public.organization_members om
  LEFT JOIN public.profiles p ON p.id = om.user_id
  WHERE om.organization_id = _org_id;

  RETURN COALESCE(_result, '[]'::json);
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_org_members TO authenticated;
