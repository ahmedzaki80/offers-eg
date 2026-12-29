-- 0008_staff_access.sql — the owner manages access, and the database enforces it
--
-- Two staff roles exist: the owner (role 'admin') and moderators (role 'editor').
-- The rule the app follows, and this file enforces:
--   * the owner alone can add or remove access;
--   * a moderator can do every moderation job (offers, businesses) but cannot
--     change who has access, cannot remove the owner and cannot create another owner;
--   * the owner's row can never be demoted or deleted through the app.
-- These functions are the only way the app changes a role, so the rule lives in
-- the database rather than in a hidden button.

-- ---------- who has access ----------
create or replace function public.staff_list()
returns table (id uuid, email text, full_name text, role user_role, created_at timestamptz)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
    if not public.is_staff() then
        raise exception 'not allowed' using errcode = '42501';
    end if;

    return query
        select p.id, u.email::text, p.full_name, p.role, p.created_at
        from public.profiles p
        join auth.users u on u.id = p.id
        where p.role in ('admin', 'editor')
        order by (p.role = 'admin') desc, p.created_at asc;
end;
$$;

-- ---------- add a moderator ----------
create or replace function public.add_moderator(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
    v_uid uuid;
    v_role user_role;
begin
    if not public.is_admin() then
        raise exception 'only the owner can add access' using errcode = '42501';
    end if;

    select u.id into v_uid from auth.users u where lower(u.email) = lower(trim(p_email));
    if v_uid is null then
        return jsonb_build_object('status', 'no_account');
    end if;

    select p.role into v_role from public.profiles p where p.id = v_uid;
    if v_role = 'admin' then
        return jsonb_build_object('status', 'already_owner');
    end if;
    if v_role = 'editor' then
        return jsonb_build_object('status', 'already_moderator');
    end if;

    update public.profiles set role = 'editor' where id = v_uid;

    insert into public.audit_log (actor_id, action, entity_type, entity_id, after)
    values (auth.uid(), 'staff.add_moderator', 'profile', v_uid::text, jsonb_build_object('role', 'editor'));

    return jsonb_build_object('status', 'ok', 'id', v_uid);
end;
$$;

-- ---------- remove a moderator ----------
create or replace function public.remove_moderator(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
    v_role user_role;
begin
    if not public.is_admin() then
        raise exception 'only the owner can remove access' using errcode = '42501';
    end if;

    if p_id = auth.uid() then
        return jsonb_build_object('status', 'self');
    end if;

    select p.role into v_role from public.profiles p where p.id = p_id;
    if v_role is null then
        return jsonb_build_object('status', 'missing');
    end if;
    if v_role = 'admin' then
        return jsonb_build_object('status', 'owner');
    end if;

    update public.profiles set role = 'customer' where id = p_id;

    insert into public.audit_log (actor_id, action, entity_type, entity_id, before)
    values (auth.uid(), 'staff.remove_moderator', 'profile', p_id::text, jsonb_build_object('role', v_role));

    return jsonb_build_object('status', 'ok');
end;
$$;

revoke all on function public.staff_list() from public;
revoke all on function public.add_moderator(text) from public;
revoke all on function public.remove_moderator(uuid) from public;

grant execute on function public.staff_list() to authenticated;
grant execute on function public.add_moderator(text) to authenticated;
grant execute on function public.remove_moderator(uuid) to authenticated;
