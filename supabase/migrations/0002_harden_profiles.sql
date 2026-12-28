-- 0002_harden_profiles.sql — close the privilege escalation on profiles
--
-- 0001 gave every signed-in person UPDATE on their own profiles row through the
-- profiles_update_self policy, and the table-level grant covered every column.
-- That meant anyone who signed up could set profiles.role = 'admin' with a
-- single PostgREST call. Two independent layers close it: the grant no longer
-- reaches the role column, and a trigger keeps role/created_at pinned even if a
-- future grant is widened by accident.

-- 1. column-level privileges: only the fields a person may edit themselves
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, locale) on public.profiles to authenticated;

-- 2. trigger: role and created_at are staff-only, on insert and on update
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    -- Requests without a signed-in end user (SQL from the dashboard, the
    -- service role, migrations) keep full control; this trigger exists to stop
    -- a signed-in person editing their own staff fields.
    if auth.uid() is null or coalesce(auth.role(), '') = 'service_role' then
        return new;
    end if;

    if tg_op = 'INSERT' then
        if not public.is_staff() then
            new.role := 'customer'::user_role;
        end if;
        return new;
    end if;

    if not public.is_staff() then
        new.role := old.role;
        new.created_at := old.created_at;
    end if;

    return new;
end;
$$;

drop trigger if exists profiles_protect_fields on public.profiles;
create trigger profiles_protect_fields
    before insert or update on public.profiles
    for each row execute function public.protect_profile_fields();
