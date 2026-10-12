-- TenaExpress database schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'client'
    CHECK (role IN ('client', 'technician', 'admin')),
  phone VARCHAR(40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

-- Server-side sessions. Only the sha256 of the token is stored.
CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions (token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);

CREATE TABLE IF NOT EXISTS care_requests (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(40),
  care_type VARCHAR(100) NOT NULL,
  location VARCHAR(200),
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Link submissions to the account that created them.
-- `CREATE TABLE IF NOT EXISTS` above is a no-op on pre-existing tables, so the
-- column must be added explicitly or inserts referencing user_id will fail.
ALTER TABLE care_requests
  ADD COLUMN IF NOT EXISTS user_id INT REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS technicians (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(40),
  skill VARCHAR(100) NOT NULL,
  experience_years INT,
  location VARCHAR(200),
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE technicians
  ADD COLUMN IF NOT EXISTS user_id INT REFERENCES users(id) ON DELETE SET NULL;

-- Approval workflow: technicians are only listed publicly once an admin
-- approves them. New registrations default to 'pending'.
ALTER TABLE technicians
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected'));
ALTER TABLE technicians
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE technicians
  ADD COLUMN IF NOT EXISTS approved_by INT REFERENCES users(id) ON DELETE SET NULL;

-- ============================================================================
-- Search & performance indexes
-- ============================================================================

-- Trigram support for fast substring (ILIKE) search.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Concatenated, lower-cased search vectors so ONE GIN index serves multi-column
-- search instead of scanning every row.
ALTER TABLE technicians
  ADD COLUMN IF NOT EXISTS search_text TEXT GENERATED ALWAYS AS (
    lower(
      COALESCE(full_name, '') || ' ' ||
      COALESCE(skill, '') || ' ' ||
      COALESCE(location, '') || ' ' ||
      COALESCE(email, '')
    )
  ) STORED;

ALTER TABLE care_requests
  ADD COLUMN IF NOT EXISTS search_text TEXT GENERATED ALWAYS AS (
    lower(
      COALESCE(full_name, '') || ' ' ||
      COALESCE(email, '') || ' ' ||
      COALESCE(care_type, '') || ' ' ||
      COALESCE(location, '')
    )
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_technicians_search_text
  ON technicians USING gin (search_text gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_technicians_status
  ON technicians (status);
CREATE INDEX IF NOT EXISTS idx_technicians_created_at
  ON technicians (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_care_requests_search_text
  ON care_requests USING gin (search_text gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_care_requests_created_at
  ON care_requests (created_at DESC, id DESC);

-- ============================================================================
-- Subscription plans (pricing models)
-- ============================================================================
-- Durations and prices are owned by the database and seeded below. The
-- feature lists shown on the pricing page are frontend-only (see
-- components/PricingPlans.tsx) and are intentionally NOT stored here.
CREATE TABLE IF NOT EXISTS subscription_plans (
  id SERIAL PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,          -- stable identifier, e.g. '1day'
  name VARCHAR(80) NOT NULL,                 -- display name, e.g. '1 Day Support'
  duration_days INT NOT NULL CHECK (duration_days > 0),
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
  sort_order INT NOT NULL DEFAULT 0,         -- display order on the pricing page
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscription_plans_active
  ON subscription_plans (is_active, sort_order);

-- Hardcoded pricing models (idempotent: safe to re-run on every schema apply).
INSERT INTO subscription_plans (code, name, duration_days, price, currency, sort_order, is_active)
VALUES
  ('1day',    '1 Day Support',    1,    750.00, 'ETB', 1, TRUE),
  ('3days',   '3 Days Support',   3,   2500.00, 'ETB', 2, TRUE),
  ('weekly',  'Weekly Support',   7,   6000.00, 'ETB', 3, TRUE),
  ('monthly', 'Monthly Support', 30,  15000.00, 'ETB', 4, TRUE)
ON CONFLICT (code) DO UPDATE
  SET name         = EXCLUDED.name,
      duration_days = EXCLUDED.duration_days,
      price        = EXCLUDED.price,
      currency     = EXCLUDED.currency,
      sort_order   = EXCLUDED.sort_order,
      is_active    = EXCLUDED.is_active,
      updated_at   = NOW();

-- Chosen pricing model on a care request (optional; legacy rows stay NULL).
ALTER TABLE care_requests
  ADD COLUMN IF NOT EXISTS plan_id INT REFERENCES subscription_plans(id) ON DELETE SET NULL;


