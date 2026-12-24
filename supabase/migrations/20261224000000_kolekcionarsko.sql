-- Kolekcionarsko izdanje je oznaka, ne kategorija (odluka V 24. 12. 2026): proizvod može biti
-- npr. u „Karte i sličice“ i biti kolekcionarski. Strane „Kolekcionarska izdanja“ (Igre) i
-- „Kolekcionarski“ (Mange i stripovi) prikazuju sve označene proizvode iz te grupe.
alter table public.listings add column if not exists collectible boolean not null default false;

grant update (collectible) on public.listings to authenticated;

-- Oglasi koji su već u tim kategorijama dobijaju oznaku.
update public.listings l
set collectible = true
from public.categories c
where c.id = l.category_id
  and c.slug in ('kolekcionarska-izdanja', 'kolekcionarski');
