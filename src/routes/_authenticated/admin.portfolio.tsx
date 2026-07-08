import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Trash2, Upload, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/portfolio")({
  component: AdminPortfolio,
});

function AdminPortfolio() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", category: "", description: "", cover_image: "", client_name: "" });
  const [uploading, setUploading] = useState(false);

  const onFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("portfolio-media").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (upErr) throw upErr;
      // Long-lived signed URL (10 years) since bucket is private
      const { data, error } = await supabase.storage.from("portfolio-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (error) throw error;
      setForm((f) => ({ ...f, cover_image: data.signedUrl }));
      toast.success("Image uploaded");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };

  const { data = [] } = useQuery({
    queryKey: ["admin-portfolio"],
    queryFn: async () => {
      const { data } = await supabase.from("portfolio_items").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("portfolio_items").insert({
        title: form.title,
        slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: form.category,
        description: form.description || null,
        cover_image: form.cover_image || null,
        client_name: form.client_name || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Portfolio item added");
      setOpen(false);
      setForm({ title: "", slug: "", category: "", description: "", cover_image: "", client_name: "" });
      qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-portfolio"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Portfolio</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-1.5 h-4 w-4" /> Add item</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New portfolio item</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="grid gap-2"><Label>Slug (optional)</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
              <div className="grid gap-2"><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Brand Identity, Product, Motion…" /></div>
              <div className="grid gap-2"><Label>Client name</Label><Input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} /></div>
              <div className="grid gap-2">
                <Label>Thumbnail image</Label>
                {form.cover_image ? (
                  <div className="overflow-hidden rounded-lg border border-border">
                    <img src={form.cover_image} alt="preview" className="aspect-video w-full object-cover" />
                  </div>
                ) : null}
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-sm text-muted-foreground hover:bg-muted/50">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  <span>{uploading ? "Uploading…" : form.cover_image ? "Replace image" : "Upload image (PNG/JPG)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                    disabled={uploading}
                  />
                </label>
              </div>
              <div className="grid gap-2"><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={() => create.mutate()} disabled={!form.title || !form.category || create.isPending}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="divide-y divide-border shadow-card">
        {data.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No portfolio items yet.</div>
        ) : data.map((p: any) => (
          <div key={p.id} className="flex items-center justify-between p-4">
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-muted-foreground">{p.category} · /{p.slug}</div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => remove.mutate(p.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}