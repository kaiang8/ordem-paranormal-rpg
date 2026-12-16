-- Run with psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f this-file.
-- Evaluates the live policy predicate for each caller without retaining fixtures.
-- The managed test connection cannot SET ROLE authenticated, so evaluate the
-- deployed predicate explicitly, substituting only the verified caller's UUID.
BEGIN;
CREATE TEMP TABLE portrait_security_fixture AS
SELECT name AS portrait, (storage.foldername(name))[1]::uuid AS uploader,
  gen_random_uuid() AS master, gen_random_uuid() AS attacker,
  gen_random_uuid() AS outsider, gen_random_uuid() AS campaign,
  gen_random_uuid() AS forged_campaign
FROM storage.objects
WHERE bucket_id = 'portraits'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
LIMIT 1;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM portrait_security_fixture) THEN
    RAISE EXCEPTION 'A real uploaded portrait is required for this regression test';
  END IF;
END $$;
INSERT INTO public.campaigns(id, owner_id, name)
SELECT campaign, master, 'Portrait permission regression' FROM portrait_security_fixture
UNION ALL
SELECT forged_campaign, attacker, 'Forged portrait regression' FROM portrait_security_fixture;
INSERT INTO public.characters(owner_id, campaign_id, name, sheet)
SELECT uploader, campaign, 'Legitimate portrait', jsonb_build_object('portrait', portrait)
FROM portrait_security_fixture
UNION ALL
SELECT attacker, forged_campaign, 'Forged portrait reference', jsonb_build_object('portrait', portrait)
FROM portrait_security_fixture;
DO $$
DECLARE
  fixture record;
  scenario record;
  predicate text;
  allowed boolean;
BEGIN
  SELECT * INTO STRICT fixture FROM portrait_security_fixture;
  SELECT qual INTO STRICT predicate FROM pg_policies
  WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'portraits_read';
  FOR scenario IN
    SELECT * FROM (VALUES
      (fixture.uploader, true, 'Uploader retains portrait access'),
      (fixture.master, true, 'Campaign master sees legitimate portrait'),
      (fixture.attacker, false, 'Forged reference does not grant portrait access'),
      (fixture.outsider, false, 'Unrelated caller cannot read the portrait')
    ) AS cases(caller, expected, rule)
  LOOP
    EXECUTE format('SELECT (%s) FROM storage.objects WHERE bucket_id = %L AND name = %L',
      replace(predicate, 'SELECT auth.uid() AS uid', format('SELECT %L::uuid AS uid', scenario.caller)),
      'portraits', fixture.portrait) INTO STRICT allowed;
    IF allowed IS DISTINCT FROM scenario.expected THEN
      RAISE EXCEPTION 'Portrait policy regression: %', scenario.rule;
    END IF;
    RAISE NOTICE 'Passed: %', scenario.rule;
  END LOOP;
END $$;
ROLLBACK;