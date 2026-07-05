import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/contact")({
  component: AdminContact,
});

function AdminContact() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const markHandled = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("contact_submissions").update({ is_handled: true }).eq("id", id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-inquiries"] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Inquiries</h1>
      {data.length === 0 ? (
        <Card className="p-10 text-center text-muted-foreground shadow-card">No inquiries yet.</Card>
      ) : (
        <div className="grid gap-3">
          {data.map((s: any) => (
            <Card key={s.id} className={`p-5 shadow-card ${!s.is_handled ? "border-primary/40" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{s.name} <span className="text-xs text-muted-foreground">· {s.email}</span></div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {s.phone ? `${s.phone} · ` : ""}{new Date(s.created_at).toLocaleString()}
                  </div>
                  {s.subject && <div className="mt-2 text-sm font-medium">{s.subject}</div>}
                  <p className="mt-2 whitespace-pre-wrap text-sm">{s.message}</p>
                </div>
                {!s.is_handled && (
                  <Button size="sm" variant="outline" onClick={() => markHandled.mutate(s.id)}>
                    <Check className="mr-1 h-4 w-4" /> Mark handled
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}