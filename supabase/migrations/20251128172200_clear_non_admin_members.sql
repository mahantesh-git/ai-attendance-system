-- Clear all non-admin members from the database

-- 1. Delete WebAuthn credentials for non-admin users
DELETE FROM public.webauthn_credentials
WHERE user_id NOT IN (
    SELECT user_id FROM public.user_roles WHERE role = 'admin'
);

-- 2. Delete from organization_members for non-admin users
DELETE FROM public.organization_members
WHERE user_id NOT IN (
    SELECT user_id FROM public.user_roles WHERE role = 'admin'
);

-- 3. Delete non-admin roles from user_roles
DELETE FROM public.user_roles
WHERE role != 'admin';
