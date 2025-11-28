-- Create functions to manage sessions bypassing RLS

-- 1. Function to get organization sessions
CREATE OR REPLACE FUNCTION public.get_org_sessions()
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
      'id', s.id,
      'name', s.name,
      'session_date', s.session_date,
      'start_time', s.start_time,
      'end_time', s.end_time,
      'created_at', s.created_at
    ) ORDER BY s.session_date DESC, s.start_time DESC
  ) INTO _result
  FROM public.attendance_sessions s
  WHERE s.organization_id = _org_id;

  RETURN COALESCE(_result, '[]'::json);
END;
$$;

-- 2. Function to create a session
CREATE OR REPLACE FUNCTION public.create_org_session(
  _name TEXT,
  _session_date DATE,
  _start_time TIME,
  _end_time TIME
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _org_id UUID;
  _session_id UUID;
BEGIN
  -- Get the user's organization_id and check if admin
  SELECT organization_id INTO _org_id
  FROM public.user_roles
  WHERE user_id = auth.uid() AND role = 'admin'
  LIMIT 1;

  IF _org_id IS NULL THEN
    RAISE EXCEPTION 'User is not an admin of any organization';
  END IF;

  INSERT INTO public.attendance_sessions (
    organization_id,
    name,
    session_date,
    start_time,
    end_time,
    created_by
  )
  VALUES (
    _org_id,
    _name,
    _session_date,
    _start_time,
    _end_time,
    auth.uid()
  )
  RETURNING id INTO _session_id;

  RETURN _session_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_org_sessions TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_org_session TO authenticated;
