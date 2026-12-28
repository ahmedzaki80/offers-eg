-- 0004_business_categories_write.sql — staff may set a business's category
--
-- 0001 gave business_categories a read policy only, so the review screen's
-- category picker could not save anything: an admin got 403 from PostgREST even
-- with a valid staff session. Staff need write access; everyone else stays read.

drop policy if exists business_categories_staff_write on public.business_categories;
create policy business_categories_staff_write on public.business_categories
    for all using (public.is_staff()) with check (public.is_staff());
