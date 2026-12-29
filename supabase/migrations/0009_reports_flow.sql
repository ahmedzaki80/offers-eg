-- 0009_reports_flow.sql — a public report/takedown flow, and staff who can close it
--
-- 0001 required a report to point at exactly one offer or business. A visitor
-- who wants to tell us "this photo is mine" or "this shop closed" has no
-- specific offer to point at, so a general report is allowed now: at most one
-- target, not exactly one.

alter table public.takedown_requests drop constraint if exists one_target;
alter table public.takedown_requests
    add constraint one_target check (num_nonnulls(offer_id, business_id) <= 1);

-- Staff close reports from the admin screens. 0001 only gave SELECT, so an
-- update from the admin UI was refused by RLS.
drop policy if exists takedown_staff_update on public.takedown_requests;
create policy takedown_staff_update on public.takedown_requests
    for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists reports_staff_update on public.reports;
create policy reports_staff_update on public.reports
    for update using (public.is_staff()) with check (public.is_staff());
