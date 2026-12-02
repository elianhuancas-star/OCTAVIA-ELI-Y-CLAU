-- Octavia · 06: almacenamiento de partituras (imágenes de las páginas)
-- Bucket privado «partituras». Rutas:
--   alumnos/<uid>/<obraId>/<paginaId>.jpg  → solo el alumno dueño y la profesora
--   libros/<libroId>/<paginaId>.jpg        → lo leen todos los usuarios con sesión; solo la profesora sube o borra
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partituras', 'partituras', false, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists partituras_leer on storage.objects;
drop policy if exists partituras_subir on storage.objects;
drop policy if exists partituras_cambiar on storage.objects;
drop policy if exists partituras_borrar on storage.objects;

create policy partituras_leer on storage.objects for select to authenticated
  using (bucket_id = 'partituras' and (
    public.es_profesora()
    or (storage.foldername(name))[1] = 'libros'
    or ((storage.foldername(name))[1] = 'alumnos' and (storage.foldername(name))[2] = auth.uid()::text)));

create policy partituras_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'partituras' and (
    public.es_profesora()
    or ((storage.foldername(name))[1] = 'alumnos' and (storage.foldername(name))[2] = auth.uid()::text)));

create policy partituras_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'partituras' and (
    public.es_profesora()
    or ((storage.foldername(name))[1] = 'alumnos' and (storage.foldername(name))[2] = auth.uid()::text)));

create policy partituras_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'partituras' and (
    public.es_profesora()
    or ((storage.foldername(name))[1] = 'alumnos' and (storage.foldername(name))[2] = auth.uid()::text)));
