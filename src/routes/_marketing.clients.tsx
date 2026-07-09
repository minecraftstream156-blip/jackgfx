import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_marketing/clients")({
  head: () => ({
    meta: [
      { title: "Clients — Jack GFX" },
      { name: "description", content: "Minecraft YouTubers and creators trusting Jack GFX for their thumbnails." },
      { property: "og:title", content: "Clients — Jack GFX" },
      { property: "og:description", content: "Creators we work with." },
    ],
  }),
  component: Clients,
});

function Clients() {
  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["all-clients"],
    queryFn: async () => {
      const { data } = await supabase
        .from("youtube_clients")
        .select("id,name,handle,subscribers,avatar_url,channel_url,featured")
        .order("featured", { ascending: false })
        .order("sort_order");
      return data ?? [];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Clients</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Trusted by creators</h1>
        <p className="mt-4 text-muted-foreground">Real Minecraft creators who grew their channels with Jack GFX thumbnails.</p>
      </div>

      {isLoading ? (
        <div className="mt-16 text-center text-muted-foreground">Loading…</div>
      ) : clients.length === 0 ? (
        <Card className="mt-16 p-12 text-center text-muted-foreground shadow-card">
          No clients added yet. Add creators from the admin panel to feature them here.
        </Card>
      ) : (
        <div className="mt-16 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {clients.map((c: any) => {
            const Wrapper: any = c.channel_url ? "a" : "div";
            return (
              <Wrapper
                key={c.id}
                {...(c.channel_url ? { href: c.channel_url, target: "_blank", rel: "noreferrer" } : {})}
                className="glow-border group block rounded-2xl bg-card transition-transform hover:-translate-y-1"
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
    </div>
  );
}
