import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PORTFOLIO } from "@/lib/site-data";

export const Route = createFileRoute("/_marketing/portfolio/$slug")({
  loader: ({ params }) => {
    const item = PORTFOLIO.find((p) => p.slug === params.slug);
    if (!item) throw notFound();
    return { item };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Project — JackOG GFX" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${loaderData.item.title} — JackOG GFX` },
        { name: "description", content: loaderData.item.summary },
        { property: "og:title", content: `${loaderData.item.title} — JackOG GFX` },
        { property: "og:description", content: loaderData.item.summary },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold">Project not found</h1>
      <p className="mt-4 text-muted-foreground">This case study may have been moved or unpublished.</p>
      <Button asChild className="mt-8"><Link to="/portfolio">Back to portfolio</Link></Button>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">{error.message}</p>
    </div>
  ),
  component: ProjectDetail,
});

function ProjectDetail() {
  const { item } = Route.useLoaderData();
  return (
    <article className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link to="/portfolio" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> All projects
      </Link>
      <div className="mt-8">
        <div className="text-xs uppercase tracking-wider text-primary">{item.category} · {item.year}</div>
        <h1 className="mt-2 font-display text-5xl font-semibold tracking-tight sm:text-6xl">{item.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl">{item.summary}</p>
      </div>
      <div className="mt-10 overflow-hidden rounded-3xl border border-border shadow-card">
        <img src={item.cover} alt={item.title} width={1600} height={1200} className="w-full" />
      </div>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Client</div>
          <div className="mt-1 font-medium">{item.client}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Discipline</div>
          <div className="mt-1 font-medium">{item.category}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Year</div>
          <div className="mt-1 font-medium">{item.year}</div>
        </div>
      </div>
      <div className="mt-16 rounded-3xl bg-gradient-primary p-10 text-primary-foreground shadow-elegant">
        <h2 className="font-display text-3xl font-semibold">Have a similar project?</h2>
        <p className="mt-3 text-primary-foreground/80">We'd love to hear about it.</p>
        <Button asChild variant="secondary" className="mt-6 rounded-full">
          <Link to="/contact">Start a project <ArrowUpRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </div>
    </article>
  );
}