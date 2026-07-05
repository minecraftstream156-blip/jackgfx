import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { STATS, SITE } from "@/lib/site-data";
import { AnimatedCounter } from "@/components/marketing/animated-counter";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/_marketing/about")({
  head: () => ({
    meta: [
      { title: "About — JackOG GFX" },
      { name: "description", content: "A small studio with a big bar. Learn how JackOG GFX partners with ambitious teams." },
      { property: "og:title", content: "About — JackOG GFX" },
      { property: "og:description", content: "A small studio with a big bar." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">The studio</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
        A small studio, obsessed with craft.
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
        {SITE.name} was founded on a simple belief: brands built with care outperform brands built with volume.
        We're a senior team who partner directly with founders, marketing leaders, and product leaders — no account layers, no handoffs.
      </p>

      <div className="mt-16 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">How we work</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>· Direct access to senior designers — no juniors doing the thinking.</li>
            <li>· Written strategy before any pixel is pushed.</li>
            <li>· Weekly demos. No black-box milestones.</li>
            <li>· Files, source, and rights transferred cleanly.</li>
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">What we believe</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>· Brand and product are the same job.</li>
            <li>· Restraint is a feature.</li>
            <li>· Motion should mean something.</li>
            <li>· Clients are collaborators, not audiences.</li>
          </ul>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-2 gap-6 rounded-3xl border border-border bg-card p-8 shadow-card sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label}>
            <div className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              <AnimatedCounter value={s.value} suffix={s.suffix} />
            </div>
            <div className="mt-2 text-xs text-muted-foreground sm:text-sm">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-16">
        <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-elegant">
          <Link to="/contact">Work with us <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );
}