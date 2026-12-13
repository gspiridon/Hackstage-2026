-- Leaderboard fans for the demo: fictional fan accounts with their points.
-- Real fans will live in public.profiles (linked to Supabase Auth); until sign-up moves to Supabase,
-- the ranking reads these rows through GET /api/leaderboard.
-- All names are invented: no real people.

BEGIN;

CREATE TABLE IF NOT EXISTS public.leaderboard_fans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL UNIQUE,
    xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
    coins INTEGER NOT NULL DEFAULT 0 CHECK (coins >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Same rule as the other tables: only the backend (service_role) reads and writes.
ALTER TABLE public.leaderboard_fans ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.leaderboard_fans FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.leaderboard_fans TO service_role;

INSERT INTO public.leaderboard_fans (username, xp, coins) VALUES
    ('andreea.bpm',     3120, 780),
    ('vlad_onrepeat',   2780, 640),
    ('ioana.liveset',   2390, 590),
    ('radu.frontrow',   2100, 505),
    ('maria.encore',    1840, 460),
    ('tudor.808',       1500, 380),
    ('bianca.hooks',    1210, 300),
    ('alex.basement',    980, 245),
    ('sara.afterhours',  720, 180),
    ('cristi.dropzone',  450, 110)
ON CONFLICT (username) DO NOTHING;

COMMIT;
