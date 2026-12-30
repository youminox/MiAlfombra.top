-- Migration for MiAlfombra.top (Supabase project ehwjvuhbimqakvzqbvvg)
-- Chat IA (gpt-4o-mini default), Amazon Click Tracking & Image Tokens

CREATE TABLE IF NOT EXISTS public.mialfombra_chat_config (
  id text PRIMARY KEY,
  is_enabled boolean NOT NULL DEFAULT true,
  ai_model text NOT NULL DEFAULT 'gpt-4o-mini',
  temperature numeric NOT NULL DEFAULT 0.4,
  daily_budget_usd numeric NOT NULL DEFAULT 5,
  max_messages_per_session integer NOT NULL DEFAULT 20,
  welcome_message text NOT NULL DEFAULT '¡Hola! Soy el asesor textil de MiAlfombra.top. Dime las medidas de tu sala, dormitorio o comedor, si tienes mascotas o suelo radiante, o qué mancha necesitas quitar, y te recomiendo la medida exacta y modelos reales en Amazon.',
  custom_instructions text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.mialfombra_chat_config (id, is_enabled, ai_model, temperature, daily_budget_usd, max_messages_per_session)
VALUES ('default', true, 'gpt-4o-mini', 0.4, 5, 20)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.mialfombra_chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id text NOT NULL,
  page_url text,
  user_agent text,
  first_user_message text,
  last_user_message text,
  messages_count integer NOT NULL DEFAULT 0,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  total_tokens integer NOT NULL DEFAULT 0,
  estimated_cost_usd numeric NOT NULL DEFAULT 0,
  model_used text NOT NULL DEFAULT 'gpt-4o-mini',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mialfombra_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.mialfombra_chat_sessions(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  suggested_options jsonb DEFAULT '[]'::jsonb,
  model text,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  total_tokens integer NOT NULL DEFAULT 0,
  cost_usd numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mialfombra_chat_messages_session ON public.mialfombra_chat_messages(session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_mialfombra_chat_sessions_last_msg ON public.mialfombra_chat_sessions(last_message_at DESC);

CREATE TABLE IF NOT EXISTS public.mialfombra_chat_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'amazon',
  target_url text NOT NULL,
  page_url text,
  article_slug text,
  article_title text,
  visitor_id text,
  session_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mialfombra_chat_clicks_created_at ON public.mialfombra_chat_clicks(created_at DESC);

CREATE TABLE IF NOT EXISTS public.mialfombra_image_tokens (
  token text PRIMARY KEY,
  label text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.mialfombra_image_tokens (token, label)
VALUES ('mialfombra-img-2026', 'MiAlfombra.top strict 20-image WebP pipeline')
ON CONFLICT (token) DO NOTHING;

-- Enable RLS (service_role bypasses RLS automatically; Edge Functions operate with service_role)
ALTER TABLE public.mialfombra_chat_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mialfombra_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mialfombra_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mialfombra_chat_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mialfombra_image_tokens ENABLE ROW LEVEL SECURITY;

-- Register MiAlfombra.top in the shared daily 150-URL auto-indexer (no extra cron created)
INSERT INTO public.indexing_domains (domain, sitemap_url, is_active, is_amazon)
VALUES ('mialfombra.top', 'https://mialfombra.top/sitemap-index.xml', true, true)
ON CONFLICT (domain) DO UPDATE
SET sitemap_url = EXCLUDED.sitemap_url,
    is_active = true,
    is_amazon = true;

-- Register MiAlfombra.top in amazon_domain_click_tables registry
INSERT INTO public.amazon_domain_click_tables (domain, section_id, click_table)
VALUES ('mialfombra.top', 'mialfombra', 'mialfombra_chat_clicks')
ON CONFLICT DO NOTHING;
