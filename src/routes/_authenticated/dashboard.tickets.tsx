import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Ticket } from "lucide-react";

const schema = z.object({
  subject: z.string().trim().min(3, "Give it a short subject").max(200),
  brief: z.string().trim().min(10, "Tell me a bit about the thumbnail").max(4000),
  budget: z.string().trim().max(80).optional().or(z.literal("")),
});

const STATUS_TINT: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-600",
  quoted: "bg-amber-500/15 text-amber-600",
  accepted: "bg-emerald-500/15 text-emerald-600",
  in_progress: "bg-violet-500/15 text-violet-600",
  closed: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/_authenticated/dashboard/tickets")({
  component: TicketsPage,
});

function TicketsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ subject: "", brief: "", budget: "" });

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["my-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tickets").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const parsed = schema.safeParse(form);
      if (!parsed.success) throw new Error(parsed.error.issues[0].message);
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const { data, error } = await supabase
        .from("tickets")
        .insert({
          user_id: u.user.id,
          subject: parsed.data.subject,
          brief: parsed.data.brief,
          budget: parsed.data.budget || null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Ticket opened — I'll reply shortly.");
      qc.invalidateQueries({ queryKey: ["my-tickets"] });
      setOpen(false);
      setForm({ subject: "", brief: "", budget: "" });
    },
    onError: (e: any) => toast.error(e.message ?? "Could not open ticket"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Tickets</h1>
          <p className="mt-1 text-muted-foreground">Chat, quotes, and delivery — all in one thread.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
              <Plus className="mr-1 h-4 w-4" /> New ticket
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Open a ticket</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="e.g. 1v1 Pit lord thumbnail" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="brief">Brief</Label>
                <Textarea id="brief" rows={5} placeholder="What's the video about? Any style, characters, or references?" value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="budget">Budget (optional)</Label>
                <Input id="budget" placeholder="e.g. $40" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
              </div>
              <Button onClick={() => create.mutate()} disabled={create.isPending} className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                {create.isPending ? "Opening…" : "Open ticket"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : tickets.length === 0 ? (
        <Card className="p-12 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><Ticket className="h-6 w-6" /></div>
          <p className="mt-4 text-muted-foreground">No tickets yet.</p>
          <Button onClick={() => setOpen(true)} className="mt-4 rounded-full bg-gradient-primary text-primary-foreground shadow-glow">Open your first ticket</Button>
        </Card>
      ) : (
        <div className="grid gap-3">
          {tickets.map((t) => (
            <Link key={t.id} to="/dashboard/tickets/$id" params={{ id: t.id }} className="block">
              <Card className="p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-glow">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold">{t.subject}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.brief}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Opened {new Date(t.created_at).toLocaleDateString()}
                      {t.quoted_price ? ` · Quote ${t.quoted_price}` : ""}
                      {t.budget ? ` · Budget ${t.budget}` : ""}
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
