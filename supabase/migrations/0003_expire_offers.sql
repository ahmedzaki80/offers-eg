-- 0003_expire_offers.sql — let the database retire stale offers on its own
--
-- The weekly collector adds drafts; nothing else should depend on an agent
-- remembering to close offers that have run out. pg_cron runs inside the
-- database on the free tier, so this costs nothing and cannot be forgotten.

create extension if not exists pg_cron;

create or replace function public.expire_stale_offers()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
    expired_published integer;
    expired_drafts integer;
begin
    update offers
       set status = 'expired'
     where status = 'published'
       and ends_at is not null
       and ends_at < current_date;
    get diagnostics expired_published = row_count;

    -- collected drafts that are already past their end date are not worth a
    -- human's review time; they stay in the table with the source intact
    update offers
       set status = 'expired'
     where status = 'collected'
       and ends_at is not null
       and ends_at < current_date;
    get diagnostics expired_drafts = row_count;

    return expired_published + expired_drafts;
end;
$$;

-- every day at 03:15 UTC, which is early morning in Cairo
select cron.unschedule('expire-stale-offers')
where exists (select 1 from cron.job where jobname = 'expire-stale-offers');

select cron.schedule('expire-stale-offers', '15 3 * * *', $$select public.expire_stale_offers();$$);
