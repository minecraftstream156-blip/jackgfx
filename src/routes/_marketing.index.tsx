import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ArrowRight, Ticket, MessageSquare, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PROCESS, SITE } from "@/lib/site-data";
import { AnimatedCounter } from "@/components/marketing/animated-counter";
import { supabase } from "@/integrations/supabase/client";
import bannerAsset from "@/assets/jackog-banner.png.asset.json";
import { useSiteSettings, s } from "@/hooks/use-site-settings";
import { useState } from "react";
import { ThumbnailLightbox } from "@/components/marketing/thumbnail-lightbox";

export const Route = createFileRoute("/_marketing/")({
  head: () => ({
    meta: [
      { title: "Jack GFX — Minecraft thumbnails engineered for clicks" },
      { name: "description", content: "A specialist Minecraft thumbnail studio for YouTubers. Bold characters, cinematic light, high-CTR compositions." },
      { property: "og:title", content: "Jack GFX — Minecraft thumbnails engineered for clicks" },
      { property: "og:description", content: "Thumbnails that make creators unmissable." },
    ],
  }),
  component: Home,
});

function Home() {
  const settings = useSiteSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const heroEyebrow = s(settings, "hero_eyebrow", "Now booking — 24h turnaround available");
  const heroHeading = s(settings, "hero_heading", "Minecraft thumbnails");
  const heroAccent = s(settings, "hero_heading_accent", "engineered for clicks");
  const heroDesc = s(settings, "description", SITE.description);
  const ctaPrimary = s(settings, "hero_cta_primary", "Open a ticket");
  const ctaSecondary = s(settings, "hero_cta_secondary", "See thumbnails");
  const banner = s(settings, "banner_url", bannerAsset.url);
  const siteName = s(settings, "site_name", SITE.name);
  const { data: thumbs = [] } = useQuery({
    queryKey: ["featured-thumbs"],
    queryFn: async () => {
      const { data } = await supabase
        .from("portfolio_items")
        .select("id,cover_image")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(6);
      return data ?? [];
    },
  });
  const { data: clients = [] } = useQuery({
    queryKey: ["featured-clients"],
    queryFn: async () => {
      const { data } = await supabase
        .from("youtube_clients")
        .select("id,name,handle,subscribers,avatar_url,channel_url")
        .order("featured", { ascending: false })
        .order("sort_order")
        .limit(8);
      return data ?? [];
    },
  });
  const { data: stats = [] } = useQuery({
    queryKey: ["site-stats"],
    queryFn: async () => {
      const { data } = await supabase
        .from("site_stats")
        .select("id,label,value,suffix,sort_order")
        .order("sort_order");
      return data ?? [];
    },
  });

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              {heroEyebrow}
            </div>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {heroHeading}{" "}
              <span className="text-aqua-gradient">{heroAccent}</span>.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">{heroDesc}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                <Link to="/contact">{ctaPrimary} <Ticket className="ml-1.5 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/portfolio">{ctaSecondary} <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[2rem] bg-gradient-primary opacity-30 blur-3xl" />
            <img
              src={banner}
              alt={`${siteName} — Thumbnail Agency`}
              width={1600}
              height={900}
              className="relative rounded-[1.5rem] border border-border shadow-glow"
            />
          </div>
        </div>
      </section>

      {/* FEATURED THUMBNAILS */}
      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div aria-hidden className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-primary/30 blur-[120px]" />
        <div aria-hidden className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-accent/25 blur-[120px]" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Work</p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Featured thumbnails</h2>
            <p className="mt-3 text-muted-foreground">Recent thumbnails crafted for top Minecraft creators. Every piece is engineered for one thing — clicks.</p>
          </div>
          <Button asChild variant="ghost" className="w-fit">
            <Link to="/portfolio">View full portfolio <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="relative">
        {thumbs.length === 0 ? (
          <Card className="mt-12 p-12 text-center text-muted-foreground shadow-card">
            No thumbnails yet — add some from the admin panel.
          </Card>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {thumbs.map((t: any, i: number) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOpenIndex(i)}
                className="glow-border group rounded-2xl bg-card text-left transition-transform hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="View thumbnail"
              >
                <div className="relative z-[2] aspect-video overflow-hidden rounded-2xl bg-muted cursor-zoom-in">
                  {t.cover_image && (
                    <img src={t.cover_image} alt="Thumbnail" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
        </div>
        <ThumbnailLightbox items={thumbs as any} index={openIndex} onClose={() => setOpenIndex(null)} onIndexChange={setOpenIndex} />
      </section>

      {/* PROCESS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">How it works</p>
          <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">From ticket to thumbnail.</h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((p, i) => {
            const Icon = [Ticket, MessageSquare, Sparkles, Zap][i];
            return (
              <Card key={p.step} className="p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-glow">
                <div className="flex items-center justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-primary text-primary-foreground"><Icon className="h-5 w-5" /></div>
                  <span className="font-display text-xs text-muted-foreground">{p.step}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CLIENTS */}
      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-accent/25 blur-[130px]" />
        <div aria-hidden className="pointer-events-none absolute -right-40 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-primary/30 blur-[130px]" />
        <div className="relative mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Clients</p>
          <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Trusted by creators.</h2>
          <p className="mt-3 text-muted-foreground">Real Minecraft YouTubers who grew their channels with Jack GFX thumbnails.</p>
        </div>
        {clients.length === 0 ? (
          <Card className="mt-12 p-12 text-center text-muted-foreground shadow-card">Add creators from the admin panel to feature them here.</Card>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {clients.map((c: any) => {
              const Wrapper: any = c.channel_url ? "a" : "div";
              return (
                <Wrapper
                  key={c.id}
                  {...(c.channel_url ? { href: c.channel_url, target: "_blank", rel: "noreferrer" } : {})}
                  className="glow-border block rounded-2xl bg-card transition-transform hover:-translate-y-1"
                >
                  <div className="relative z-[2] rounded-2xl bg-card p-6 text-center">
                    <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border border-border bg-muted">
                      {c.avatar_url && <img src={c.avatar_url} alt={c.name} className="h-full w-full object-cover" />}
                    </div>
                    <div className="mt-4 font-display text-sm font-semibold uppercase tracking-wide">{c.name}</div>
                    {c.handle && <div className="text-xs text-muted-foreground">{c.handle}</div>}
                    {c.subscribers && <div className="mt-3 font-display text-2xl font-semibold text-aqua-gradient">{c.subscribers}</div>}
                  </div>
                </Wrapper>
              );
            })}
          </div>
        )}
        <div className="mt-10 text-center">
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/clients">View all clients <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* STATS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-border bg-card p-10 shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s: any) => (
            <div key={s.id}>
              <div className="font-display text-5xl font-semibold tracking-tight text-aqua-gradient">
                <AnimatedCounter value={s.value} suffix={s.suffix || ""} />
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 text-primary-foreground shadow-glow sm:p-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Need a thumbnail? Open a ticket.</h2>
              <p className="mt-3 text-primary-foreground/80">Quotes usually within an hour. Delivery from 24h.</p>
            </div>
            <Button asChild size="lg" variant="secondary" className="rounded-full">
              <Link to="/contact">Start now <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
