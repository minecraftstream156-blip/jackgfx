import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PORTFOLIO, PORTFOLIO_CATEGORIES } from "@/lib/site-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — JackOG GFX" },
      { name: "description", content: "Selected work from JackOG GFX: brand identity, product, motion, editorial, packaging, and social." },
      { property: "og:title", content: "Portfolio — JackOG GFX" },
      { property: "og:description", content: "Selected work from the studio." },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const items = useMemo(() => {
    return PORTFOLIO.filter((p) => (cat === "All" || p.category === cat))
      .filter((p) =>
        [p.title, p.category, p.client, p.summary]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
      );
  }, [cat, q]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">Portfolio</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Selected work</h1>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {PORTFOLIO_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-colors",
                cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-accent",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" className="pl-9 rounded-full" />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-20 text-center text-muted-foreground">No projects match your filters.</div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <Link
              key={p.slug}
              to="/portfolio/$slug"
              params={{ slug: p.slug }}
              className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-elegant"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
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
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{p.category} · {p.year}</div>
                  <div className="mt-1 font-display text-lg font-semibold">{p.title}</div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}