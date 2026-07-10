import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: AdminSettings,
});

const FIELDS: { key: string; label: string; type?: "text" | "textarea" | "image"; hint?: string }[] = [
  { key: "site_name", label: "Site name" },
  { key: "tagline", label: "Tagline" },
  { key: "description", label: "Description", type: "textarea" },
  { key: "hero_eyebrow", label: "Hero eyebrow (top pill)" },
  { key: "hero_heading", label: "Hero heading (first part)" },
  { key: "hero_heading_accent", label: "Hero heading (highlighted part)" },
  { key: "hero_cta_primary", label: "Hero primary button" },
  { key: "hero_cta_secondary", label: "Hero secondary button" },
  { key: "logo_url", label: "Logo", type: "image", hint: "Square. Shown in header & footer." },
  { key: "banner_url", label: "Hero banner image", type: "image", hint: "Wide 16:9 image shown on the home hero." },
  { key: "email", label: "Contact email" },
  { key: "discord_handle", label: "Discord handle" },
  { key: "discord_url", label: "Discord URL" },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "youtube_url", label: "YouTube URL" },
  { key: "crafted", label: "Footer signature" },
];

function AdminSettings() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("key,value");
      return data ?? [];
    },
  });

  useEffect(() => {
    const map: Record<string, string> = {};
    data.forEach((r: any) => { map[r.key] = r.value ?? ""; });
    setForm(map);
  }, [data]);

  const saveAll = async () => {
    setSaving(true);
    try {
      const rows = Object.entries(form).map(([key, value]) => ({ key, value }));
      const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
      if (error) throw error;
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin-settings"] });
      qc.invalidateQueries({ queryKey: ["site-settings"] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (key: string, file: File) => {
    setUploadingKey(key);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `settings/${key}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("portfolio-media").upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw upErr;
      const { data, error } = await supabase.storage.from("portfolio-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (error) throw error;
      setForm((f) => ({ ...f, [key]: data.signedUrl }));
      toast.success("Uploaded — click Save to publish");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Site settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Edit branding, hero text, logo, banner and social links.</p>
        </div>
        <Button onClick={saveAll} disabled={saving || isLoading} className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>

      <Card className="p-6 shadow-card">
        <div className="grid gap-5 md:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.type === "textarea" || f.type === "image" ? "md:col-span-2" : ""}>
              <Label className="mb-2 block">{f.label}</Label>
              {f.type === "textarea" ? (
                <Textarea rows={3} value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              ) : f.type === "image" ? (
                <div className="space-y-3">
                  {form[f.key] && (
                    <img src={form[f.key]} alt="" className="max-h-40 rounded-lg border border-border object-contain bg-muted" />
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-muted">
                      {uploadingKey === f.key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      {uploadingKey === f.key ? "Uploading…" : "Upload image"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && uploadImage(f.key, e.target.files[0])}
                        disabled={uploadingKey === f.key}
                      />
                    </label>
                    {form[f.key] && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, [f.key]: "" })}>
                        Remove
                      </Button>
                    )}
                  </div>
                  <Input placeholder="…or paste an image URL" value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                </div>
              ) : (
                <Input value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
              )}
              {f.hint && <p className="mt-1.5 text-xs text-muted-foreground">{f.hint}</p>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}