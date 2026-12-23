-- 23. 12. 2026: imejl obaveštenja.
-- Na svakih 5 minuta baza (pg_cron + pg_net) poziva Edge funkciju „posalji-mejlove“, koja:
--  * šalje imejl o novim porukama koje primalac nije pročitao ni posle 10 minuta,
--  * prosleđuje nove zahteve iz kontakt forme na kontakt@sajamonline.com.
-- Funkcija šalje preko Resend-a tek kad se u Supabase doda tajna RESEND_API_KEY; do tada ne radi ništa.

create extension if not exists pg_net;

alter table public.notifications add column if not exists emailed_at timestamptz;
alter table public.contact_requests add column if not exists emailed_at timestamptz;

-- Korisnik može da isključi imejlove o porukama (Podešavanja profila).
alter table public.profiles add column if not exists email_notifications boolean not null default true;
grant update (email_notifications) on public.profiles to authenticated;

-- Ključ kojim cron poziva funkciju. Pravi ga baza i čuva u Vault-u; ne zapisuje se nigde drugde.
select vault.create_secret(
  replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  'mejlovi_token',
  'Ključ kojim pg_cron poziva Edge funkciju posalji-mejlove'
)
where not exists (select 1 from vault.secrets where name = 'mejlovi_token');

create or replace function public.email_token_ok(t text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'mejlovi_token' and decrypted_secret = t);
$$;

-- Nepročitane poruke za imejl, jedan red po primaocu. Čeka se 10 minuta (možda je korisnik na sajtu),
-- a starije od dana se preskaču.
create or replace function public.pending_message_emails()
returns table (user_id uuid, email text, display_name text, notification_ids bigint[], senders text[], titles text[])
language sql
security definer
set search_path = ''
as $$
  select n.user_id, u.email::text, p.display_name,
         array_agg(n.id order by n.created_at),
         array_agg(distinct coalesce(s.display_name, 'Korisnik')),
         array_agg(distinct coalesce(l.title, 'proizvod'))
  from public.notifications n
  join public.profiles p on p.id = n.user_id
  join auth.users u on u.id = n.user_id
  left join public.profiles s on s.id = (n.data->>'sender_id')::uuid
  left join public.listings l on l.id = (n.data->>'listing_id')::bigint
  where n.type = 'nova_poruka'
    and n.read_at is null
    and n.emailed_at is null
    and n.created_at < now() - interval '10 minutes'
    and n.created_at > now() - interval '1 day'
    and p.email_notifications
    and p.blocked_at is null
    and u.email is not null
    -- Samo jedan imejl po razgovoru (V, 23. 12. 2026): ako je za taj razgovor već poslat imejl, a
    -- korisnik ga još nije otvorio, nove poruke u njemu ne šalju novi imejl.
    and not exists (
      select 1 from public.notifications r
      where r.user_id = n.user_id and r.type = 'nova_poruka'
        and r.data->>'conversation_id' = n.data->>'conversation_id'
        and r.emailed_at is not null and r.read_at is null
    )
  group by n.user_id, u.email, p.display_name;
$$;

create or replace function public.pending_contact_emails()
returns setof public.contact_requests
language sql
security definer
set search_path = ''
as $$
  select * from public.contact_requests
  where emailed_at is null and created_at > now() - interval '7 days'
  order by created_at;
$$;

create or replace function public.mark_emailed(kind text, ids bigint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if kind = 'poruke' then
    update public.notifications set emailed_at = now() where id = any(ids);
  elsif kind = 'kontakt' then
    update public.contact_requests set emailed_at = now() where id = any(ids);
  end if;
end;
$$;

-- Ove funkcije sme da zove samo Edge funkcija (service_role), ne i korisnici.
revoke all on function public.email_token_ok(text) from public, anon, authenticated;
revoke all on function public.pending_message_emails() from public, anon, authenticated;
revoke all on function public.pending_contact_emails() from public, anon, authenticated;
revoke all on function public.mark_emailed(text, bigint[]) from public, anon, authenticated;
grant execute on function public.email_token_ok(text) to service_role;
grant execute on function public.pending_message_emails() to service_role;
grant execute on function public.pending_contact_emails() to service_role;
grant execute on function public.mark_emailed(text, bigint[]) to service_role;

select cron.schedule(
  'posalji-mejlove',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://kmscpkzhnzaxzliwsszd.supabase.co/functions/v1/posalji-mejlove',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-sajam-token', (select decrypted_secret from vault.decrypted_secrets where name = 'mejlovi_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
  $$
);
