import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_marketing/portfolio")({
  head: () => ({
    meta: [
      { title: "Thumbnails — Jack GFX" },
      { name: "description", content: "Minecraft thumbnails crafted by Jack GFX for top YouTube creators." },
      { property: "og:title", content: "Thumbnails — Jack GFX" },
      { property: "og:description", content: "Selected thumbnail work." },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const { data: items = [] } = useQuery({
    queryKey: ["thumbnails"],
    queryFn: async () => {
      const { data } = await supabase
        .from("portfolio_items")
        .select("id,cover_image")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">The Work</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Featured Thumbnails</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">A selection of recent thumbnails crafted for top Minecraft creators. Every piece is engineered for one thing — clicks.</p>

      {items.length === 0 ? (
        <Card className="mt-16 p-12 text-center text-muted-foreground shadow-card">
          No thumbnails uploaded yet.
        </Card>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p: any) => (
            <div key={p.id} className="glow-border group overflow-hidden rounded-2xl bg-card transition-transform hover:-translate-y-1">
              <div className="relative z-[2] aspect-video overflow-hidden rounded-2xl bg-muted">
                {p.cover_image && (
                  <img src={p.cover_image} alt="Thumbnail" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
