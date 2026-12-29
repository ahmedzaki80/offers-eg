-- Offer photos: staff upload from the phone form, public read for the site.
insert into storage.buckets (id, name, public)
values ('offer-images', 'offer-images', true)
on conflict (id) do nothing;

drop policy if exists "staff read offer images" on storage.objects;
create policy "staff read offer images" on storage.objects
  for select to authenticated
  using (bucket_id = 'offer-images');

drop policy if exists "staff upload offer images" on storage.objects;
create policy "staff upload offer images" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'offer-images'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );

drop policy if exists "staff update offer images" on storage.objects;
create policy "staff update offer images" on storage.objects
  for update to authenticated
  using (bucket_id = 'offer-images')
  with check (
    bucket_id = 'offer-images'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );

drop policy if exists "staff delete offer images" on storage.objects;
create policy "staff delete offer images" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'offer-images'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );
