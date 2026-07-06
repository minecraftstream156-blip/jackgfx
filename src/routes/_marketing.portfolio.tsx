import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/portfolio")({
  head: () => ({
    meta: [
      { title: "Thumbnails — JackOG GFX" },
      { name: "description", content: "Minecraft thumbnails crafted by JackOG GFX for top YouTube creators." },
      { property: "og:title", content: "Thumbnails — JackOG GFX" },
      { property: "og:description", content: "Selected thumbnail work." },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const { data: items = [] } = useQuery({
    queryKey: ["thumbnails"],
    queryFn: async () => {
      const { data } = await supabase
        .from("portfolio_items")
        .select("id,title,category,cover_image,client_name,description")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const cats = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i: any) => i.category && set.add(i.category));
    return ["All", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    return items
      .filter((p: any) => cat === "All" || p.category === cat)
      .filter((p: any) =>
        [p.title, p.category, p.client_name, p.description].filter(Boolean).join(" ").toLowerCase().includes(q.toLowerCase()),
      );
  }, [items, cat, q]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Work</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Featured Thumbnails</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">A selection of recent thumbnails crafted for top Minecraft creators. Every piece is engineered for one thing — clicks.</p>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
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
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search thumbnails" className="pl-9 rounded-full" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-16 p-12 text-center text-muted-foreground shadow-card">
          {items.length === 0 ? "No thumbnails uploaded yet." : "No thumbnails match your filters."}
        </Card>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p: any) => (
            <div key={p.id} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-glow">
              <div className="aspect-video overflow-hidden bg-muted">
                {p.cover_image && (
                  <img src={p.cover_image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                )}
              </div>
              <div className="p-4">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{p.category || "Thumbnail"}{p.client_name ? ` · ${p.client_name}` : ""}</div>
                <div className="mt-1 font-display text-base font-semibold">{p.title}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
