import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Ticket, MessageCircle, Users, Palette } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [ticketsAll, ticketsOpen, creators, thumbs] = await Promise.all([
        supabase.from("tickets").select("id", { count: "exact", head: true }),
        supabase.from("tickets").select("id", { count: "exact", head: true }).neq("status", "closed"),
        supabase.from("youtube_clients").select("id", { count: "exact", head: true }),
        supabase.from("portfolio_items").select("id", { count: "exact", head: true }),
      ]);
      return {
        tickets: ticketsAll.count ?? 0,
        open: ticketsOpen.count ?? 0,
        creators: creators.count ?? 0,
        thumbs: thumbs.count ?? 0,
      };
    },
  });

  const items = [
    { label: "Total tickets", value: stats?.tickets ?? 0, icon: Ticket, tint: "bg-primary/15 text-primary" },
    { label: "Open tickets", value: stats?.open ?? 0, icon: MessageCircle, tint: "bg-amber-500/15 text-amber-600" },
    { label: "Creators", value: stats?.creators ?? 0, icon: Users, tint: "bg-emerald-500/15 text-emerald-600" },
    { label: "Thumbnails", value: stats?.thumbs ?? 0, icon: Palette, tint: "bg-violet-500/15 text-violet-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Admin overview</h1>
        <p className="mt-1 text-muted-foreground">Studio activity at a glance.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s) => (
          <Card key={s.label} className="p-6 shadow-card">
            <div className={`inline-grid h-10 w-10 place-items-center rounded-xl ${s.tint}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-xs text-muted-foreground">{s.label}</div>
            <div className="mt-1 font-display text-3xl font-semibold">{s.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
