import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

const empty = { name: "", handle: "", subscribers: "", avatar_url: "", channel_url: "", featured: false, sort_order: 0 };

export const Route = createFileRoute("/_authenticated/admin/youtube-clients")({
  component: AdminYoutubeClients,
});

function AdminYoutubeClients() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);

  const { data: items = [] } = useQuery({
    queryKey: ["admin-yt-clients"],
    queryFn: async () => {
      const { data } = await supabase.from("youtube_clients").select("*").order("featured", { ascending: false }).order("sort_order");
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Name is required");
      const payload = {
        name: form.name.trim(),
        handle: form.handle.trim() || null,
        subscribers: form.subscribers.trim() || null,
        avatar_url: form.avatar_url.trim() || null,
        channel_url: form.channel_url.trim() || null,
        featured: form.featured,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editId) {
        const { error } = await supabase.from("youtube_clients").update(payload).eq("id", editId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("youtube_clients").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editId ? "Creator updated" : "Creator added");
      qc.invalidateQueries({ queryKey: ["admin-yt-clients"] });
      setOpen(false);
      setEditId(null);
      setForm(empty);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const startEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      name: c.name || "",
      handle: c.handle || "",
      subscribers: c.subscribers || "",
      avatar_url: c.avatar_url || "",
      channel_url: c.channel_url || "",
      featured: !!c.featured,
      sort_order: c.sort_order || 0,
    });
    setOpen(true);
  };

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("youtube_clients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Removed");
      qc.invalidateQueries({ queryKey: ["admin-yt-clients"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleFeatured = useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase.from("youtube_clients").update({ featured }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-yt-clients"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Creators</h1>
          <p className="mt-1 text-muted-foreground">YouTubers featured on your Clients page.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditId(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow"><Plus className="mr-1 h-4 w-4" /> Add creator</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit creator" : "Add creator"}</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="LuigiToan" /></div>
              <div className="grid gap-2"><Label>Handle</Label><Input value={form.handle} onChange={(e) => setForm({ ...form, handle: e.target.value })} placeholder="@LuigiToan" /></div>
              <div className="grid gap-2"><Label>Subscribers</Label><Input value={form.subscribers} onChange={(e) => setForm({ ...form, subscribers: e.target.value })} placeholder="310k" /></div>
              <div className="grid gap-2"><Label>Avatar URL</Label><Input value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} placeholder="https://..." /></div>
              <div className="grid gap-2"><Label>Channel URL</Label><Input value={form.channel_url} onChange={(e) => setForm({ ...form, channel_url: e.target.value })} placeholder="https://youtube.com/@..." /></div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <Label htmlFor="featured">Featured</Label>
                <Switch id="featured" checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} />
              </div>
              <div className="grid gap-2"><Label>Sort order</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></div>
              <Button onClick={() => save.mutate()} disabled={save.isPending} className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                {save.isPending ? "Saving…" : editId ? "Save changes" : "Add"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground shadow-card">No creators yet.</Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c: any) => (
            <Card key={c.id} className="p-5 shadow-card">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                  {c.avatar_url && <img src={c.avatar_url} alt={c.name} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display font-semibold">{c.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{c.handle || "—"} · {c.subscribers || "—"}</div>
                </div>
                <Button size="icon" variant="ghost" onClick={() => startEdit(c)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => del.mutate(c.id)} aria-label="Delete">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Featured</span>
                <Switch checked={c.featured} onCheckedChange={(v) => toggleFeatured.mutate({ id: c.id, featured: v })} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
