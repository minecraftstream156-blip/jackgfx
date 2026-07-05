import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Layout, Film, Megaphone, Package, Camera, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/site-data";

const ICONS = { Sparkles, Layout, Film, Megaphone, Package, Camera } as const;

export const Route = createFileRoute("/_marketing/services")({
  head: () => ({
    meta: [
      { title: "Services — JackOG GFX" },
      { name: "description", content: "Brand identity, web & product, motion, social, packaging, and content." },
      { property: "og:title", content: "Services — JackOG GFX" },
      { property: "og:description", content: "The six disciplines the studio ships." },
    ],
  }),
  component: Services,
});

function Services() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Services</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
          Six disciplines. One bar.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Every engagement mixes and matches. Start with what you need most; scale as your brand grows.
        </p>
      </div>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => {
          const Icon = ICONS[s.icon as keyof typeof ICONS];
          return (
            <Card key={s.slug} className="group flex flex-col gap-4 p-8 shadow-card transition-all hover:-translate-y-1 hover:shadow-elegant">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold">{s.title}</h2>
              <p className="text-sm text-muted-foreground">{s.blurb}</p>
            </Card>
          );
        })}
      </div>

      <div className="mt-16">
        <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-elegant">
          <Link to="/contact">Start a project <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );
}