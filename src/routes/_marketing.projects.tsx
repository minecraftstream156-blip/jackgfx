import { createFileRoute, Link } from "@tanstack/react-router";
import { PORTFOLIO } from "@/lib/site-data";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/_marketing/projects")({
  head: () => ({
    meta: [
      { title: "Projects — JackOG GFX" },
      { name: "description", content: "Recent projects delivered by JackOG GFX." },
      { property: "og:title", content: "Projects — JackOG GFX" },
      { property: "og:description", content: "Recent projects delivered by JackOG GFX." },
    ],
  }),
  component: Projects,
});

function Projects() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">Projects</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Recent work, briefly.</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">A short list. For full case studies visit the portfolio.</p>
      <div className="mt-12 divide-y divide-border rounded-2xl border border-border bg-card">
        {PORTFOLIO.map((p) => (
          <Link
            key={p.slug}
            to="/portfolio/$slug"
            params={{ slug: p.slug }}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5 hover:bg-accent transition-colors"
          >
            <div className="flex min-w-0 items-center gap-4">
              <img src={p.cover} alt="" width={64} height={64} loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0">
                <div className="truncate font-display text-lg font-semibold">{p.title}</div>
                <div className="truncate text-xs text-muted-foreground">{p.category} · {p.client} · {p.year}</div>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </div>
  );
}