import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/admin/clients")({
  component: Clients,
});

function Clients() {
  const { data = [] } = useQuery({
    queryKey: ["admin-clients"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, company, phone, created_at").order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Clients</h1>
      <Card className="divide-y divide-border shadow-card">
        {data.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No clients yet.</div>
        ) : data.map((c: any) => (
          <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
            <div className="min-w-0">
              <div className="truncate font-medium">{c.full_name || "Unnamed"}</div>
              <div className="truncate text-xs text-muted-foreground">
                {c.company || "—"}{c.phone ? ` · ${c.phone}` : ""}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">Joined {new Date(c.created_at).toLocaleDateString()}</div>
          </div>
        ))}
      </Card>
    </div>
  );
}