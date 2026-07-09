
-- Loosen portfolio_items: image-only uploads
ALTER TABLE public.portfolio_items ALTER COLUMN title DROP NOT NULL;
ALTER TABLE public.portfolio_items ALTER COLUMN slug DROP NOT NULL;
ALTER TABLE public.portfolio_items ALTER COLUMN category DROP NOT NULL;
ALTER TABLE public.portfolio_items ALTER COLUMN slug SET DEFAULT gen_random_uuid()::text;

-- Editable site stats
CREATE TABLE public.site_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  value INTEGER NOT NULL DEFAULT 0,
  suffix TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_stats TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_stats TO authenticated;
GRANT ALL ON public.site_stats TO service_role;
ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Stats: public read" ON public.site_stats FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Stats: admin manage" ON public.site_stats FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_site_stats_updated BEFORE UPDATE ON public.site_stats FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_stats (key, label, value, suffix, sort_order) VALUES
  ('thumbnails', 'Thumbnails delivered', 480, '+', 1),
  ('creators', 'Creators served', 62, '', 2),
  ('turnaround', 'Average turnaround', 24, 'h', 3),
  ('repeat', 'Repeat rate', 98, '%', 4);
