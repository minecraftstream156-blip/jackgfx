import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

const STATUS_TINT: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-600",
  quoted: "bg-amber-500/15 text-amber-600",
  accepted: "bg-emerald-500/15 text-emerald-600",
  in_progress: "bg-violet-500/15 text-violet-600",
  closed: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/_authenticated/admin/tickets")({
  component: AdminTickets,
});

function AdminTickets() {
  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["admin-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*, profiles:profiles!tickets_user_id_fkey(full_name)")
        .order("created_at", { ascending: false });
      if (error) {
        // fallback without profile join
        const { data: raw } = await supabase.from("tickets").select("*").order("created_at", { ascending: false });
        return raw ?? [];
      }
      return data ?? [];
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Tickets</h1>
        <p className="mt-1 text-muted-foreground">All client orders and conversations.</p>
      </div>
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : tickets.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground shadow-card">No tickets yet.</Card>
      ) : (
        <div className="grid gap-3">
          {tickets.map((t: any) => (
            <Link key={t.id} to="/admin/tickets/$id" params={{ id: t.id }} className="block">
              <Card className="p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold">{t.subject}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.brief}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {t.profiles?.full_name || "Client"} · {new Date(t.created_at).toLocaleString()}
                      {t.budget ? ` · Budget ${t.budget}` : ""}
                      {t.quoted_price ? ` · Quote ${t.quoted_price}` : ""}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_TINT[t.status] ?? ""}`}>
                    {t.status.replace("_", " ")}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
