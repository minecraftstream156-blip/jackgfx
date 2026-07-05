import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/status-utils";
import { toast } from "sonner";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/projects")({
  component: AdminProjects,
});

function AdminProjects() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ client_id: "", title: "", description: "", status: "pending", progress: 0, due_date: "", budget_cents: "" });

  const { data: projects = [] } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data } = await supabase.from("projects").select("*, profiles(full_name, company)").order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const { data: clients = [] } = useQuery({
    queryKey: ["admin-client-options"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, company").order("full_name");
      return data ?? [];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("projects").insert({
        client_id: form.client_id,
        title: form.title,
        description: form.description || null,
        status: form.status as any,
        progress: Number(form.progress),
        due_date: form.due_date || null,
        budget_cents: form.budget_cents ? Number(form.budget_cents) * 100 : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Project created");
      setOpen(false);
      setForm({ client_id: "", title: "", description: "", status: "pending", progress: 0, due_date: "", budget_cents: "" });
      qc.invalidateQueries({ queryKey: ["admin-projects"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateProgress = useMutation({
    mutationFn: async ({ id, progress, status }: { id: string; progress: number; status: string }) => {
      const { error } = await supabase.from("projects").update({ progress, status: status as any }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-projects"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Projects</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-1.5 h-4 w-4" /> New project</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create project</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Client</Label>
                <Select value={form.client_id} onValueChange={(v) => setForm({ ...form, client_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select a client" /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.full_name} {c.company ? `— ${c.company}` : ""}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="grid gap-2"><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2"><Label>Due date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></div>
                <div className="grid gap-2"><Label>Progress %</Label><Input type="number" min={0} max={100} value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} /></div>
                <div className="grid gap-2"><Label>Budget (USD)</Label><Input type="number" value={form.budget_cents} onChange={(e) => setForm({ ...form, budget_cents: e.target.value })} /></div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => create.mutate()} disabled={!form.client_id || !form.title || create.isPending}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="divide-y divide-border shadow-card">
        {projects.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No projects yet.</div>
        ) : projects.map((p: any) => (
          <div key={p.id} className="grid grid-cols-1 gap-4 p-4 md:grid-cols-[minmax(0,2fr)_auto_auto_auto] md:items-center">
            <div className="min-w-0">
              <Link to="/dashboard/projects/$id" params={{ id: p.id }} className="truncate font-medium hover:text-primary">
                {p.title}
              </Link>
              <div className="truncate text-xs text-muted-foreground">
                {p.profiles?.full_name}{p.profiles?.company ? ` · ${p.profiles.company}` : ""}
              </div>
            </div>
            <Select value={p.status} onValueChange={(v) => updateProgress.mutate({ id: p.id, status: v, progress: p.progress })}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              type="number" min={0} max={100} defaultValue={p.progress}
              className="w-24"
              onBlur={(e) => {
                const v = Number(e.target.value);
                if (v !== p.progress) updateProgress.mutate({ id: p.id, progress: v, status: p.status });
              }}
            />
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium w-fit ${STATUS_STYLE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}