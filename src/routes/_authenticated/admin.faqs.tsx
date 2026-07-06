import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const empty = { question: "", answer: "", sort_order: 0, is_published: true };

export const Route = createFileRoute("/_authenticated/admin/faqs")({
  component: AdminFaqs,
});

function AdminFaqs() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const { data: items = [] } = useQuery({
    queryKey: ["admin-faqs"],
    queryFn: async () => {
      const { data } = await supabase.from("faqs").select("*").order("sort_order");
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.question.trim() || !form.answer.trim()) throw new Error("Question and answer are required");
      const { error } = await supabase.from("faqs").insert({ ...form, sort_order: Number(form.sort_order) || 0 });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("FAQ added");
      qc.invalidateQueries({ queryKey: ["admin-faqs"] });
      setOpen(false); setForm(empty);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("faqs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-faqs"] }),
  });

  const togglePub = useMutation({
    mutationFn: async ({ id, is_published }: { id: string; is_published: boolean }) => {
      const { error } = await supabase.from("faqs").update({ is_published }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-faqs"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">FAQs</h1>
          <p className="mt-1 text-muted-foreground">Questions shown on the public FAQ page.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow"><Plus className="mr-1 h-4 w-4" /> Add FAQ</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add FAQ</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2"><Label>Question</Label><Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
              <div className="grid gap-2"><Label>Answer</Label><Textarea rows={5} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} /></div>
              <div className="grid gap-2"><Label>Sort order</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <Label htmlFor="pub">Published</Label>
                <Switch id="pub" checked={form.is_published} onCheckedChange={(v) => setForm({ ...form, is_published: v })} />
              </div>
              <Button onClick={() => save.mutate()} disabled={save.isPending} className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                {save.isPending ? "Saving…" : "Add"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground shadow-card">No FAQs yet.</Card>
      ) : (
        <div className="grid gap-3">
          {items.map((f: any) => (
            <Card key={f.id} className="p-5 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-display font-semibold">{f.question}</div>
                  <div className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{f.answer}</div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex items-center gap-1 text-xs">
                    <Switch checked={f.is_published} onCheckedChange={(v) => togglePub.mutate({ id: f.id, is_published: v })} />
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => del.mutate(f.id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
