-- ML Model Monitor schema (manually applied for Windows drizzle-kit workaround)

CREATE TYPE model_status AS ENUM ('active', 'degraded', 'rolled_back', 'shadow');
CREATE TYPE drift_severity AS ENUM ('stable', 'warning', 'critical');
CREATE TYPE feature_type AS ENUM ('continuous', 'categorical');
CREATE TYPE alert_severity AS ENUM ('warning', 'critical');
CREATE TYPE alert_type AS ENUM ('drift', 'latency', 'null_rate', 'schema_mismatch', 'prediction_skew');
CREATE TYPE alert_status AS ENUM ('active', 'resolved');
CREATE TYPE latency_status AS ENUM ('normal', 'warning', 'critical');

CREATE TABLE IF NOT EXISTS model_versions (
  id serial PRIMARY KEY,
  user_id text,
  name text NOT NULL,
  version text NOT NULL,
  status model_status NOT NULL DEFAULT 'active',
  deployed_at timestamp NOT NULL DEFAULT now(),
  daily_users integer NOT NULL DEFAULT 0,
  description text
);

CREATE TABLE IF NOT EXISTS drift_metrics (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  timestamp timestamp NOT NULL DEFAULT now(),
  psi_score real NOT NULL,
  ks_statistic real NOT NULL,
  chi_square_stat real NOT NULL,
  drift_severity drift_severity NOT NULL DEFAULT 'stable',
  feature_count integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS feature_drift_scores (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  feature_name text NOT NULL,
  feature_type feature_type NOT NULL,
  psi_score real NOT NULL,
  ks_statistic real NOT NULL,
  severity drift_severity NOT NULL DEFAULT 'stable',
  null_rate real NOT NULL DEFAULT 0,
  baseline_null_rate real NOT NULL DEFAULT 0,
  last_updated timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS latency_metrics (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  timestamp timestamp NOT NULL DEFAULT now(),
  p50_ms real NOT NULL,
  p95_ms real NOT NULL,
  p99_ms real NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  error_rate real NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alerts (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  severity alert_severity NOT NULL,
  type alert_type NOT NULL,
  message text NOT NULL,
  triggered_at timestamp NOT NULL DEFAULT now(),
  resolved_at timestamp,
  status alert_status NOT NULL DEFAULT 'active',
  runbook_url text
);

CREATE TABLE IF NOT EXISTS feature_stats (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  feature_name text NOT NULL,
  feature_type feature_type NOT NULL,
  null_rate real NOT NULL DEFAULT 0,
  baseline_null_rate real NOT NULL DEFAULT 0,
  schema_mismatch boolean NOT NULL DEFAULT false,
  last_updated timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prediction_baselines (
  id serial PRIMARY KEY,
  model_id integer NOT NULL REFERENCES model_versions(id),
  bin text NOT NULL,
  label text NOT NULL,
  count real NOT NULL,
  proportion real NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_keys (
  id serial PRIMARY KEY,
  name text NOT NULL,
  key_hash text NOT NULL UNIQUE,
  key_prefix text NOT NULL,
  is_admin boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now(),
  last_used_at timestamp
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id serial PRIMARY KEY,
  session_id text NOT NULL,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id serial PRIMARY KEY,
  token text NOT NULL UNIQUE,
  user_id integer NOT NULL REFERENCES users(id),
  expires_at timestamp NOT NULL,
  created_at timestamp NOT NULL DEFAULT now()
);
