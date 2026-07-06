import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, MessageCircle, CheckCircle2, Plus } from "lucide-react";

const STATUS_TINT: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-600",
  quoted: "bg-amber-500/15 text-amber-600",
  accepted: "bg-emerald-500/15 text-emerald-600",
  in_progress: "bg-violet-500/15 text-violet-600",
  closed: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: Overview,
});

function Overview() {
  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["my-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tickets").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const { data: profile } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
      return data;
    },
  });

  const open = tickets.filter((t) => !["closed"].includes(t.status)).length;
  const done = tickets.filter((t) => t.status === "closed").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Welcome{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.
          </h1>
          <p className="mt-1 text-muted-foreground">Your orders and messages, at a glance.</p>
        </div>
        <Button asChild className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
          <Link to="/dashboard/tickets"><Plus className="mr-1 h-4 w-4" /> New ticket</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary"><Ticket className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Total tickets</div>
              <div className="font-display text-2xl font-semibold">{tickets.length}</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-600"><MessageCircle className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Open</div>
              <div className="font-display text-2xl font-semibold">{open}</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600"><CheckCircle2 className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Closed</div>
              <div className="font-display text-2xl font-semibold">{done}</div>
            </div>
          </div>
        </Card>
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Recent tickets</h2>
        {isLoading ? (
          <div className="mt-6 text-sm text-muted-foreground">Loading…</div>
        ) : tickets.length === 0 ? (
          <Card className="mt-6 p-10 text-center shadow-card">
            <p className="text-muted-foreground">No tickets yet.</p>
            <Button asChild className="mt-4 rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
              <Link to="/dashboard/tickets">Open your first ticket</Link>
            </Button>
          </Card>
        ) : (
          <div className="mt-6 grid gap-3">
            {tickets.slice(0, 6).map((t) => (
              <Link key={t.id} to="/dashboard/tickets/$id" params={{ id: t.id }} className="block">
                <Card className="p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold">{t.subject}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.brief}</p>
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
    </div>
  );
}
