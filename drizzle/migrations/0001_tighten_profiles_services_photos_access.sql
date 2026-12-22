drop policy "Anyone reads public profiles" on public.profiles;
create policy "Owner or admins read profiles" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

drop policy "Anyone reads services" on public.services;
create policy "Owners or admins read services" on public.services
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

drop policy "Anyone views listing photos" on storage.objects;
create policy "Users view own listing photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy "Owners add listing images" on public.listing_images;
create policy "Owners add listing images" on public.listing_images
  for insert to authenticated
  with check (
    listing_id in (select id from public.listings where user_id = (select auth.uid()))
    and path like (select auth.uid())::text || '/%'
  );