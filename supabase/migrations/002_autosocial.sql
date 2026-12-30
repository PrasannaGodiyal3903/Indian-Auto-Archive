CREATE TABLE autosocial_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id), enabled boolean NOT NULL DEFAULT false,
  publishing_time time NOT NULL DEFAULT '09:00', timezone text NOT NULL DEFAULT 'Asia/Kolkata' CHECK (timezone = 'Asia/Kolkata'),
  mode text NOT NULL DEFAULT 'hybrid' CHECK (mode = 'hybrid'), strategy text NOT NULL DEFAULT 'mixed' CHECK (strategy = 'mixed')
);
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES ('autosocial','autosocial',true,15000000,ARRAY['image/jpeg']),
       ('autosocial-research','autosocial-research',false,15000000,ARRAY['image/jpeg'])
ON CONFLICT(id) DO NOTHING;
INSERT INTO autosocial_settings(id) VALUES (true);
CREATE TABLE autosocial_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), topic text NOT NULL, topic_key text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('news','spotlight','comparison','engineering','manufacturer','history','ev')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','rejected','scheduled','publishing','published','failed')),
  confidence text NOT NULL DEFAULT 'low' CHECK (confidence IN ('high','medium','low')),
  caption text NOT NULL DEFAULT '', hashtags jsonb NOT NULL DEFAULT '[]', research jsonb NOT NULL DEFAULT '{}',
  quality jsonb NOT NULL DEFAULT '{}', scheduled_at timestamptz, published_at timestamptz, media_id text UNIQUE,
  container_id text, auto_eligible boolean NOT NULL DEFAULT false, initial_batch boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX autosocial_queue ON autosocial_posts(status, scheduled_at);
CREATE TABLE autosocial_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), post_id uuid NOT NULL REFERENCES autosocial_posts(id),
  slide_number int NOT NULL CHECK (slide_number BETWEEN 1 AND 10), storage_path text NOT NULL,
  public_url text NOT NULL, alt_text text NOT NULL, validation jsonb NOT NULL, content jsonb NOT NULL,
  UNIQUE(post_id,slide_number)
);
CREATE TABLE autosocial_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), post_id uuid NOT NULL REFERENCES autosocial_posts(id),
  url text NOT NULL, title text NOT NULL, published_at timestamptz, retrieved_at timestamptz NOT NULL DEFAULT now(), claims jsonb NOT NULL
);
CREATE TABLE autosocial_image_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), original_url text NOT NULL, storage_path text NOT NULL,
  photographer text NOT NULL, license text NOT NULL, copyright text NOT NULL, width int NOT NULL, height int NOT NULL,
  vehicle text NOT NULL, generation text NOT NULL, image_type text NOT NULL, rights_evidence text NOT NULL,
  verified_by text, verified_at timestamptz, rights_status text NOT NULL DEFAULT 'pending' CHECK (rights_status IN ('pending','approved','revoked'))
);
CREATE TABLE autosocial_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), post_id uuid NOT NULL REFERENCES autosocial_posts(id),
  decision text NOT NULL, reviewer text NOT NULL, comments text, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE autosocial_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), job_key text NOT NULL UNIQUE, job_type text NOT NULL,
  status text NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
  lease_until timestamptz NOT NULL, owner uuid NOT NULL, retry_count int NOT NULL DEFAULT 0, error_details text
);
CREATE TABLE autosocial_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), post_id uuid NOT NULL REFERENCES autosocial_posts(id),
  media_id text UNIQUE, published_url text, published_at timestamptz, status text NOT NULL, response jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE autosocial_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, post_id uuid REFERENCES autosocial_posts(id),
  event text NOT NULL, details jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX autosocial_events_recent ON autosocial_events(created_at DESC);
CREATE TABLE autosocial_connections (
  id boolean PRIMARY KEY DEFAULT true CHECK(id), encrypted_token text NOT NULL, user_id text NOT NULL,
  expires_at timestamptz NOT NULL, refreshed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE autosocial_rate_limits (
  key text PRIMARY KEY, window_start timestamptz NOT NULL, hits int NOT NULL
);
CREATE FUNCTION autosocial_rate(k text, max_hits int) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; BEGIN
  INSERT INTO autosocial_rate_limits VALUES(k,now(),1)
  ON CONFLICT(key) DO UPDATE SET
    hits=CASE WHEN autosocial_rate_limits.window_start<now()-interval '1 minute' THEN 1 ELSE autosocial_rate_limits.hits+1 END,
    window_start=CASE WHEN autosocial_rate_limits.window_start<now()-interval '1 minute' THEN now() ELSE autosocial_rate_limits.window_start END
  RETURNING hits INTO n;
  RETURN n<=max_hits;
END $$;
REVOKE ALL ON FUNCTION autosocial_rate(text,int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION autosocial_rate(text,int) TO service_role;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['autosocial_settings','autosocial_posts','autosocial_slides','autosocial_sources','autosocial_image_assets','autosocial_approvals','autosocial_jobs','autosocial_publications','autosocial_events','autosocial_connections','autosocial_rate_limits'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON %I FROM anon, authenticated', t);
    EXECUTE format('GRANT ALL ON %I TO service_role', t);
  END LOOP;
END $$;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
-- Atomic lease acquisition. A worker must retain its owner ID for release.
CREATE FUNCTION autosocial_claim(k text, typ text, worker uuid, seconds int DEFAULT 1800) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int; BEGIN
  INSERT INTO autosocial_jobs(job_key,job_type,status,lease_until,owner)
  VALUES(k,typ,'running',now()+make_interval(secs=>seconds),worker)
  ON CONFLICT(job_key) DO UPDATE SET status='running',owner=worker,started_at=now(),finished_at=NULL,
    lease_until=now()+make_interval(secs=>seconds),retry_count=autosocial_jobs.retry_count+1
  WHERE autosocial_jobs.status='failed' OR (autosocial_jobs.status='running' AND autosocial_jobs.lease_until<now());
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n=1;
END $$;
REVOKE ALL ON FUNCTION autosocial_claim(text,text,uuid,int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION autosocial_claim(text,text,uuid,int) TO service_role;
