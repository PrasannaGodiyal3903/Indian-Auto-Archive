-- Run after migration 002 and after creating the two Vault secrets described in AUTOSOCIAL.md.
-- Supabase Cron uses UTC. Keep this separate from migrations so deployment is explicit.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
CREATE EXTENSION IF NOT EXISTS supabase_vault;

CREATE OR REPLACE FUNCTION public.autosocial_dispatch(action text) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE base text; secret text;
BEGIN
  IF action NOT IN ('prepare','news','tick') THEN RAISE EXCEPTION 'Invalid action'; END IF;
  SELECT decrypted_secret INTO base FROM vault.decrypted_secrets WHERE name='autosocial_base_url';
  SELECT decrypted_secret INTO secret FROM vault.decrypted_secrets WHERE name='autosocial_cron_secret';
  IF base IS NULL OR secret IS NULL OR base !~ '^https://[a-zA-Z0-9.-]+$' OR length(secret)<32 THEN
    RAISE EXCEPTION 'AutoSocial Vault configuration missing';
  END IF;
  RETURN net.http_post(url:=base||'/api/autosocial/cron',
    headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||secret),
    body:=jsonb_build_object('action',action),timeout_milliseconds:=300000);
END $$;
REVOKE ALL ON FUNCTION public.autosocial_dispatch(text) FROM PUBLIC, anon, authenticated, service_role;
SELECT cron.schedule('autosocial-prepare','30 12 * * *',$$SELECT public.autosocial_dispatch('prepare')$$);
SELECT cron.schedule('autosocial-news','15 3 * * *',$$SELECT public.autosocial_dispatch('news')$$);
SELECT cron.schedule('autosocial-publish','30 3 * * *',$$SELECT public.autosocial_dispatch('tick')$$);
SELECT cron.schedule('autosocial-recovery','*/15 * * * *',$$SELECT public.autosocial_dispatch('tick')$$);
