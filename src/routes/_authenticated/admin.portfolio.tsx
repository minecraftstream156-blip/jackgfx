import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Upload, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/portfolio")({
  component: AdminPortfolio,
});

function AdminPortfolio() {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["admin-portfolio"],
    queryFn: async () => {
      const { data } = await supabase.from("portfolio_items").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let ok = 0;
    for (const file of Array.from(files)) {
      try {
        const ext = file.name.split(".").pop() || "png";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("portfolio-media").upload(path, file, {
          contentType: file.type,
          upsert: false,
        });
        if (upErr) throw upErr;
        const { data, error } = await supabase.storage.from("portfolio-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
        if (error) throw error;
        const { error: insErr } = await supabase.from("portfolio_items").insert({ cover_image: data.signedUrl });
        if (insErr) throw insErr;
        ok++;
      } catch (e: any) {
        toast.error(e.message);
      }
    }
    setUploading(false);
    if (ok > 0) {
      toast.success(`${ok} thumbnail${ok > 1 ? "s" : ""} uploaded`);
      qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
    }
  };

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
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Thumbnails</h1>
          <p className="mt-1 text-sm text-muted-foreground">Upload images — that's it. They appear instantly on your Thumbnails page.</p>
        </div>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-card/50 px-6 py-12 text-sm text-muted-foreground transition-colors hover:bg-muted/40">
        {uploading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <Upload className="h-6 w-6 text-primary" />}
        <span className="font-display text-base font-semibold text-foreground">
          {uploading ? "Uploading…" : "Drop thumbnails here"}
        </span>
        <span>PNG or JPG · multiple files supported</span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => onFiles(e.target.files)}
          disabled={uploading}
        />
      </label>

      {data.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground shadow-card">No thumbnails uploaded yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p: any) => (
            <div key={p.id} className="glow-border group relative overflow-hidden rounded-xl bg-card shadow-card">
              <div className="relative z-[2] aspect-video overflow-hidden rounded-xl bg-muted">
                {p.cover_image && <img src={p.cover_image} alt="" className="h-full w-full object-cover" />}
              </div>
              <Button
                size="icon"
                variant="destructive"
                onClick={() => { if (confirm("Delete this thumbnail?")) remove.mutate(p.id); }}
                className="absolute right-2 top-2 z-[3] h-9 w-9 shadow-lg"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}