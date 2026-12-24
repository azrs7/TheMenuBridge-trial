alter table public.menu_items
  add column if not exists is_hidden boolean not null default false;
