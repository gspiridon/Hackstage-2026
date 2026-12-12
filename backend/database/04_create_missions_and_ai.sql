
BEGIN;

CREATE TABLE public.seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT false,
    CHECK (ends_at > starts_at)
);

CREATE TABLE public.missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    song_id UUID REFERENCES public.songs(id),
    season_id UUID REFERENCES public.seasons(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    mission_type TEXT NOT NULL CHECK (
        mission_type IN (
            'feedback',
            'comment',
            'repost',
            'story',
            'video',
            'quiz'
        )
    ),
    base_points INTEGER NOT NULL CHECK (base_points > 0),
    multiplier INTEGER NOT NULL DEFAULT 1
        CHECK (multiplier BETWEEN 1 AND 3),
    is_special BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ends_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (ends_at IS NULL OR ends_at > starts_at)
);

CREATE TABLE public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    mission_id UUID NOT NULL REFERENCES public.missions(id),
    submitted_text TEXT,
    proof_url TEXT,
    post_url TEXT,
    proof_hash TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            status IN ('pending', 'approved', 'rejected')
        ),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, mission_id)
);

CREATE TABLE public.ai_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL UNIQUE
        REFERENCES public.submissions(id) ON DELETE CASCADE,
    is_relevant BOOLEAN,
    is_spam BOOLEAN,
    is_duplicate BOOLEAN NOT NULL DEFAULT false,
    requires_manual_review BOOLEAN NOT NULL DEFAULT true,
    feedback TEXT,
    model_used TEXT,
    analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX submissions_proof_hash_idx
ON public.submissions(proof_hash);

ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_validations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON
    public.seasons,
    public.missions,
    public.submissions,
    public.ai_validations
FROM PUBLIC, anon, authenticated;

GRANT ALL ON
    public.seasons,
    public.missions,
    public.submissions,
    public.ai_validations
TO service_role;

COMMIT;
