alter table public.menu_items enable row level security;

drop policy if exists "menubridge_public_menu_read" on public.menu_items;
drop policy if exists "menubridge_authenticated_menu_access" on public.menu_items;
drop policy if exists "menubridge_owner_rows_only" on public.menu_items;
drop policy if exists "menubridge_owner_insert_only" on public.menu_items;
drop policy if exists "menubridge_owner_update_only" on public.menu_items;
drop policy if exists "menubridge_owner_delete_only" on public.menu_items;

create policy "menubridge_public_menu_read"
on public.menu_items
for select
to anon
using (true);

create policy "menubridge_authenticated_menu_access"
on public.menu_items
as permissive
for all
to authenticated
using (true)
with check (true);

create policy "menubridge_owner_rows_only"
on public.menu_items
as restrictive
for select
to authenticated
using (
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'malabar@menubridge.com' and restaurant = 'Malabar Cafe')
  or
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'vargina@menubridge.com' and restaurant = 'Restoran Vargina Corner')
);

create policy "menubridge_owner_insert_only"
on public.menu_items
as restrictive
for insert
to authenticated
with check (
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'malabar@menubridge.com' and restaurant = 'Malabar Cafe')
  or
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'vargina@menubridge.com' and restaurant = 'Restoran Vargina Corner')
);

create policy "menubridge_owner_update_only"
on public.menu_items
as restrictive
for update
to authenticated
using (
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'malabar@menubridge.com' and restaurant = 'Malabar Cafe')
  or
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'vargina@menubridge.com' and restaurant = 'Restoran Vargina Corner')
)
with check (
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'malabar@menubridge.com' and restaurant = 'Malabar Cafe')
  or
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'vargina@menubridge.com' and restaurant = 'Restoran Vargina Corner')
);

create policy "menubridge_owner_delete_only"
on public.menu_items
as restrictive
for delete
to authenticated
using (
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'malabar@menubridge.com' and restaurant = 'Malabar Cafe')
  or
  (lower(coalesce(auth.jwt() ->> 'email', '')) = 'vargina@menubridge.com' and restaurant = 'Restoran Vargina Corner')
);
