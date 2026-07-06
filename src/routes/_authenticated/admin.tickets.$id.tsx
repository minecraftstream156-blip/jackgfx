import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { TicketChat } from "@/components/tickets/ticket-chat";

const STATUSES = ["open", "quoted", "accepted", "in_progress", "closed"] as const;

export const Route = createFileRoute("/_authenticated/admin/tickets/$id")({
  component: AdminTicketDetail,
  errorComponent: ({ error, reset }) => (
    <div className="p-8">
      <p className="text-sm text-destructive">{error.message}</p>
      <Button onClick={reset} className="mt-4">Retry</Button>
    </div>
  ),
  notFoundComponent: () => <div className="p-8 text-muted-foreground">Ticket not found.</div>,
});

function AdminTicketDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [quote, setQuote] = useState("");
  const [status, setStatus] = useState<string>("open");

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["admin-ticket", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("tickets").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  useEffect(() => {
    if (ticket) {
      setQuote(ticket.quoted_price ?? "");
      setStatus(ticket.status);
    }
  }, [ticket]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("tickets").update({ quoted_price: quote || null, status: status as any }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Ticket updated");
      qc.invalidateQueries({ queryKey: ["admin-ticket", id] });
      qc.invalidateQueries({ queryKey: ["admin-tickets"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading) return <div className="text-muted-foreground">Loading…</div>;
  if (!ticket) return null;

  return (
    <div className="space-y-6">
      <Link to="/admin/tickets" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> All tickets
      </Link>
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">{ticket.subject}</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{ticket.brief}</p>
      </div>

      <Card className="grid gap-4 p-5 shadow-card sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="grid gap-2">
          <Label>Quoted price</Label>
          <Input value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="$40" />
        </div>
        <div className="grid gap-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => save.mutate()} disabled={save.isPending} className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
          {save.isPending ? "Saving…" : "Save"}
        </Button>
      </Card>

      <TicketChat ticketId={ticket.id} />
    </div>
  );
}
