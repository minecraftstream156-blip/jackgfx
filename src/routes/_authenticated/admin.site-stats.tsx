import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/site-stats")({
  component: AdminSiteStats,
});

type Row = { id: string; key: string; label: string; value: number; suffix: string; sort_order: number };

function AdminSiteStats() {
  const qc = useQueryClient();
  const [rows, setRows] = useState<Row[]>([]);

  const { data = [] } = useQuery({
    queryKey: ["admin-site-stats"],
    queryFn: async () => {
      const { data } = await supabase.from("site_stats").select("*").order("sort_order");
      return (data ?? []) as Row[];
    },
  });

  useEffect(() => { setRows(data); }, [data]);

  const save = useMutation({
    mutationFn: async (r: Row) => {
      const { error } = await supabase.from("site_stats").update({
        label: r.label,
        value: Number(r.value) || 0,
        suffix: r.suffix || "",
        sort_order: Number(r.sort_order) || 0,
      }).eq("id", r.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["admin-site-stats"] });
      qc.invalidateQueries({ queryKey: ["site-stats"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const update = (id: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Site stats</h1>
        <p className="mt-1 text-muted-foreground">Edit the counters that appear on your homepage.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.id} className="p-5 shadow-card">
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label>Label</Label>
                <Input value={r.label} onChange={(e) => update(r.id, { label: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label>Value</Label>
                  <Input type="number" value={r.value} onChange={(e) => update(r.id, { value: Number(e.target.value) })} />
                </div>
                <div className="grid gap-1.5">
                  <Label>Suffix</Label>
                  <Input value={r.suffix} onChange={(e) => update(r.id, { suffix: e.target.value })} placeholder="+, %, h…" />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label>Sort order</Label>
                <Input type="number" value={r.sort_order} onChange={(e) => update(r.id, { sort_order: Number(e.target.value) })} />
              </div>
              <Button
                onClick={() => save.mutate(r)}
                disabled={save.isPending}
                className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow"
              >
                <Save className="mr-1.5 h-4 w-4" /> Save
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}