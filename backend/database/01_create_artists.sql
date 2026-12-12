
CREATE TABLE public.artists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    genre TEXT,
    bio TEXT,
    image_url TEXT,
    is_emerging BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable security
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;

-- Backend access only
REVOKE ALL ON public.artists FROM anon, authenticated;
GRANT ALL ON public.artists TO service_role;
