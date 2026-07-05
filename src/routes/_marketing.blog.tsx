import { createFileRoute, Link } from "@tanstack/react-router";
import { BLOG } from "@/lib/site-data";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/_marketing/blog")({
  head: () => ({
    meta: [
      { title: "Blog — JackOG GFX" },
      { name: "description", content: "Notes and essays from the studio." },
      { property: "og:title", content: "Blog — JackOG GFX" },
      { property: "og:description", content: "Notes and essays from the studio." },
    ],
  }),
  component: Blog,
});

function Blog() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">Journal</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Notes from the studio.</h1>
      <div className="mt-12 grid gap-4">
        {BLOG.map((p) => (
          <Link
            key={p.slug}
            to="/blog/$slug"
            params={{ slug: p.slug }}
            className="group flex flex-col gap-2 rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-elegant"
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
              <span>{new Date(p.date).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
              <span>{p.read}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold">{p.title}</h2>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}