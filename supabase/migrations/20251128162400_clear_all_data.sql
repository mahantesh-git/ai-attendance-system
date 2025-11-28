-- Clear all data from database tables
-- WARNING: This will delete ALL data!

-- Truncate tables in correct order (respecting foreign key constraints)
TRUNCATE TABLE public.attendance_records CASCADE;
TRUNCATE TABLE public.attendance_sessions CASCADE;
TRUNCATE TABLE public.organization_members CASCADE;
TRUNCATE TABLE public.webauthn_credentials CASCADE;
TRUNCATE TABLE public.user_roles CASCADE;
TRUNCATE TABLE public.organizations CASCADE;
TRUNCATE TABLE public.profiles CASCADE;

-- Note: This does not delete users from auth.users
-- To delete auth users, you need to do it through Supabase Dashboard or Auth API
