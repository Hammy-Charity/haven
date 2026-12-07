-- Photo uploads for impact updates. Public bucket: photos appear on member websites.
-- Members may upload only into their own organization's folder (<org id>/<file>).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('update-photos', 'update-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "members upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'update-photos' and is_member(((storage.foldername(name))[1])::uuid));
create policy "members remove own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'update-photos' and is_member(((storage.foldername(name))[1])::uuid));
create policy "staff manage photos" on storage.objects for all to authenticated
  using (bucket_id = 'update-photos' and can_edit()) with check (bucket_id = 'update-photos' and can_edit());
