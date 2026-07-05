import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, Sparkles, Layout, Film, Megaphone, Package, Camera, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SERVICES, PORTFOLIO, TESTIMONIALS, STATS, SITE } from "@/lib/site-data";
import { AnimatedCounter } from "@/components/marketing/animated-counter";
import hero from "@/assets/hero.jpg";

const ICONS = { Sparkles, Layout, Film, Megaphone, Package, Camera } as const;

export const Route = createFileRoute("/_marketing/")({
  component: Home,
});

function Home() {
  const featured = PORTFOLIO.slice(0, 3);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-hero-glow pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Booking Q3 — 2 slots left
            </div>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Design that <span className="text-gradient">moves the needle</span> — for teams that ship.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              {SITE.description}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-elegant hover:opacity-90">
                <Link to="/portfolio">View Portfolio <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/contact">Start a Project</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto mt-16 max-w-5xl">
            <div className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[2rem] bg-gradient-primary opacity-25 blur-3xl" />
            <img
              src={hero}
              alt="Abstract JackOG GFX studio composition"
              width={1600}
              height={1200}
              className="relative rounded-[1.5rem] border border-border shadow-elegant"
            />
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">What we do</p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              A studio, six disciplines, one bar.
            </h2>
          </div>
          <Button asChild variant="ghost" className="w-fit">
            <Link to="/services">All services <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.slice(0, 6).map((s) => {
            const Icon = ICONS[s.icon as keyof typeof ICONS];
            return (
              <Card key={s.slug} className="group relative overflow-hidden p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elegant">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.blurb}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* PORTFOLIO */}
      <section className="bg-sidebar text-sidebar-foreground">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">Selected work</p>
              <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                Work that speaks first.
              </h2>
            </div>
            <Button asChild variant="secondary" className="w-fit rounded-full">
              <Link to="/portfolio">View all projects <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <Link
                key={p.slug}
                to="/portfolio/$slug"
                params={{ slug: p.slug }}
                className="group block overflow-hidden rounded-2xl border border-sidebar-border bg-sidebar-accent"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={p.cover}
                    alt={p.title}
                    width={1024}
                    height={768}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-sidebar-foreground/60">{p.category}</div>
                    <div className="mt-1 font-display text-lg font-semibold">{p.title}</div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-border bg-card p-10 shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="font-display text-5xl font-semibold tracking-tight">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">Clients say</p>
          <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Partners, not vendors.
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="p-6 shadow-card">
              <div className="flex gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed">"{t.quote}"</blockquote>
              <div className="mt-6 text-sm font-medium">
                {t.name}
                <span className="text-muted-foreground font-normal"> — {t.role}, {t.company}</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-10 text-primary-foreground shadow-elegant sm:p-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
                Have a project in mind? Let's talk.
              </h2>
              <p className="mt-3 text-primary-foreground/80">
                Tell us about your goals. We'll send a proposal within a week.
              </p>
            </div>
            <Button asChild size="lg" variant="secondary" className="rounded-full">
              <Link to="/contact">Start a project <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}