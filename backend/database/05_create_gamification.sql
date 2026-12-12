
BEGIN;

CREATE TABLE public.rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    cost INTEGER NOT NULL CHECK (cost > 0),
    stock INTEGER NOT NULL DEFAULT 1 CHECK (stock >= 0),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    reward_id UUID NOT NULL REFERENCES public.rewards(id),
    coins_spent INTEGER NOT NULL CHECK (coins_spent > 0),
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            status IN ('pending', 'fulfilled', 'cancelled')
        ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.point_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    submission_id UUID UNIQUE REFERENCES public.submissions(id),
    redemption_id UUID UNIQUE REFERENCES public.redemptions(id),
    season_id UUID REFERENCES public.seasons(id),
    xp_delta INTEGER NOT NULL DEFAULT 0 CHECK (xp_delta >= 0),
    coins_delta INTEGER NOT NULL DEFAULT 0,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (xp_delta <> 0 OR coins_delta <> 0)
);

CREATE TABLE public.collab_proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    season_id UUID NOT NULL UNIQUE REFERENCES public.seasons(id),
    artist_one_id UUID NOT NULL REFERENCES public.artists(id),
    artist_two_id UUID NOT NULL REFERENCES public.artists(id),
    concept TEXT,
    status TEXT NOT NULL DEFAULT 'proposed'
        CHECK (
            status IN (
                'proposed',
                'accepted',
                'declined',
                'in_production',
                'released'
            )
        ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (artist_one_id <> artist_two_id)
);

CREATE INDEX point_transactions_user_idx
ON public.point_transactions(user_id);

CREATE INDEX point_transactions_season_idx
ON public.point_transactions(season_id);

ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_proposals ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON
    public.rewards,
    public.redemptions,
    public.point_transactions,
    public.collab_proposals
FROM PUBLIC, anon, authenticated;

GRANT ALL ON
    public.rewards,
    public.redemptions,
    public.point_transactions,
    public.collab_proposals
TO service_role;

COMMIT;
