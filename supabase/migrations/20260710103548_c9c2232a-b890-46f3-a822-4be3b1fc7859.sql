
CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "settings public read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "settings admin insert" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "settings admin update" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "settings admin delete" ON public.site_settings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (key, value) VALUES
  ('site_name', 'Jack GFX'),
  ('tagline', 'Thumbnails engineered for clicks'),
  ('description', 'A specialist Minecraft thumbnail studio. Bold characters, cinematic light, high-CTR compositions — built for creators who ship.'),
  ('email', 'durgeshgamingofficial@gmail.com'),
  ('discord_handle', 'goatjackog'),
  ('discord_url', 'https://discord.com/users/goatjackog'),
  ('instagram_url', 'https://instagram.com/'),
  ('youtube_url', 'https://youtube.com/'),
  ('crafted', 'Crafted By JackOG_'),
  ('hero_eyebrow', 'Now booking — 24h turnaround available'),
  ('hero_heading', 'Minecraft thumbnails'),
  ('hero_heading_accent', 'engineered for clicks'),
  ('hero_cta_primary', 'Open a ticket'),
  ('hero_cta_secondary', 'See thumbnails'),
  ('logo_url', ''),
  ('banner_url', '')
ON CONFLICT (key) DO NOTHING;
