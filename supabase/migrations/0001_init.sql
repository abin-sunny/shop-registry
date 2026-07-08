-- Shop registry: shops table, RLS policies, and nearby_shops search RPC.
-- Keep the `category` check constraint in sync with SHOP_CATEGORIES in
-- lib/types/shop.ts.

create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  description text check (char_length(description) <= 2000),
  category text not null check (
    category in (
      'restaurant',
      'cafe',
      'retail',
      'grocery',
      'health_beauty',
      'services',
      'entertainment',
      'other'
    )
  ),
  place_id text not null check (char_length(place_id) > 0),
  formatted_address text not null check (char_length(formatted_address) > 0),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index shops_category_idx on public.shops (category);
create index shops_owner_id_idx on public.shops (owner_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger shops_set_updated_at
before update on public.shops
for each row
execute function public.set_updated_at();

alter table public.shops enable row level security;

grant select on public.shops to anon, authenticated;
grant insert, update, delete on public.shops to authenticated;

create policy "Shops are publicly readable"
on public.shops for select
to anon, authenticated
using (true);

create policy "Owners can insert their own shops"
on public.shops for insert
to authenticated
with check ((select auth.uid()) = owner_id);

create policy "Owners can update their own shops"
on public.shops for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

create policy "Owners can delete their own shops"
on public.shops for delete
to authenticated
using ((select auth.uid()) = owner_id);

-- Haversine-distance search, avoids depending on the postgis extension.
create or replace function public.nearby_shops(
  center_lat double precision,
  center_lng double precision,
  radius_meters double precision default 5000,
  category_filter text default null,
  search_text text default null
)
returns table (
  id uuid,
  name text,
  description text,
  category text,
  formatted_address text,
  latitude double precision,
  longitude double precision,
  distance_meters double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  select *
  from (
    select
      s.id,
      s.name,
      s.description,
      s.category,
      s.formatted_address,
      s.latitude,
      s.longitude,
      6371000 * acos(
        least(1, greatest(-1,
          cos(radians(center_lat)) * cos(radians(s.latitude))
            * cos(radians(s.longitude) - radians(center_lng))
          + sin(radians(center_lat)) * sin(radians(s.latitude))
        ))
      ) as distance_meters
    from public.shops s
    where (category_filter is null or s.category = category_filter)
      and (
        search_text is null
        or s.name ilike '%' || replace(replace(replace(search_text, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      )
  ) matched
  where distance_meters <= radius_meters
  order by distance_meters asc
  limit 50;
$$;

grant execute on function public.nearby_shops(
  double precision, double precision, double precision, text, text
) to anon, authenticated;
