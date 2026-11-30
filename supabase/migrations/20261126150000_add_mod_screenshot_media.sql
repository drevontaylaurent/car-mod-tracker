alter table public.mods
  add column if not exists photo_path text;

notify pgrst, 'reload schema';
