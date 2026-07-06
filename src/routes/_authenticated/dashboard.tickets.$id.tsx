import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { TicketChat } from "@/components/tickets/ticket-chat";

export const Route = createFileRoute("/_authenticated/dashboard/tickets/$id")({
  component: TicketDetail,
  errorComponent: ({ error, reset }) => (
    <div className="p-8">
      <p className="text-sm text-destructive">{error.message}</p>
      <Button onClick={reset} className="mt-4">Retry</Button>
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-muted-foreground">Ticket not found.</div>,
});

const STATUS_TINT: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-600",
  quoted: "bg-amber-500/15 text-amber-600",
  accepted: "bg-emerald-500/15 text-emerald-600",
  in_progress: "bg-violet-500/15 text-violet-600",
  closed: "bg-muted text-muted-foreground",
};

function TicketDetail() {
  const { id } = Route.useParams();
  const { data: ticket, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("tickets").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  if (isLoading) return <div className="text-muted-foreground">Loading…</div>;
  if (!ticket) return null;

  return (
    <div className="space-y-6">
      <Link to="/dashboard/tickets" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> All tickets
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">{ticket.subject}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{ticket.brief}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_TINT[ticket.status] ?? ""}`}>
          {ticket.status.replace("_", " ")}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4 shadow-card">
          <div className="text-xs text-muted-foreground">Budget</div>
          <div className="mt-1 font-display text-lg">{ticket.budget || "—"}</div>
        </Card>
        <Card className="p-4 shadow-card">
          <div className="text-xs text-muted-foreground">Quoted price</div>
          <div className="mt-1 font-display text-lg text-aqua-gradient">{ticket.quoted_price || "Awaiting quote"}</div>
        </Card>
        <Card className="p-4 shadow-card">
          <div className="text-xs text-muted-foreground">Opened</div>
          <div className="mt-1 font-display text-lg">{new Date(ticket.created_at).toLocaleDateString()}</div>
        </Card>
      </div>
      <TicketChat ticketId={ticket.id} />
    </div>
  );
}
