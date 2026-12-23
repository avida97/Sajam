-- 23. 12. 2026: zakazani poslovi u bazi.
-- Provera „Da li je prodato?“ za oglase rezervisane duže od 48 h, svaki sat.
create extension if not exists pg_cron;

select cron.schedule(
  'provera-prodaje',
  '7 * * * *',
  $$select public.send_status_checks()$$
);
