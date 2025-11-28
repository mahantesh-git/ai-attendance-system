-- Backfill existing admins into organization_members if they are missing

INSERT INTO public.organization_members (organization_id, user_id, department)
SELECT organization_id, user_id, 'Administration'
FROM public.user_roles
WHERE role = 'admin'
AND NOT EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE organization_members.organization_id = user_roles.organization_id
    AND organization_members.user_id = user_roles.user_id
);
