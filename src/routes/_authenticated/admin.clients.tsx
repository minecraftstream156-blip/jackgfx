import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Shield, ShieldOff } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/clients")({
  component: Clients,
});

function Clients() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-clients"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, full_name, company, phone, created_at").order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const { data: roles = [] } = useQuery({
    queryKey: ["admin-user-roles"],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("user_id, role");
      return data ?? [];
    },
  });
  const isAdmin = (uid: string) => roles.some((r: any) => r.user_id === uid && r.role === "admin");

  const toggle = useMutation({
    mutationFn: async ({ uid, makeAdmin }: { uid: string; makeAdmin: boolean }) => {
      if (makeAdmin) {
        const { error } = await supabase.from("user_roles").insert({ user_id: uid, role: "admin" });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "admin");
        if (error) throw error;
      }
    },
    onSuccess: (_d, v) => {
      toast.success(v.makeAdmin ? "Admin role granted" : "Admin role removed");
      qc.invalidateQueries({ queryKey: ["admin-user-roles"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Members</h1>
        <p className="mt-1 text-sm text-muted-foreground">Grant or revoke admin access for any member.</p>
      </div>
      <Card className="divide-y divide-border shadow-card">
        {data.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No clients yet.</div>
        ) : data.map((c: any) => {
          const admin = isAdmin(c.id);
          return (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{c.full_name || "Unnamed"}</span>
                  {admin && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">Admin</span>}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {c.company || "—"}{c.phone ? ` · ${c.phone}` : ""} · Joined {new Date(c.created_at).toLocaleDateString()}
                </div>
              </div>
              <Button
                size="sm"
                variant={admin ? "outline" : "default"}
                disabled={toggle.isPending}
                onClick={() => {
                  if (!confirm(admin ? "Remove admin access from this member?" : "Grant admin access to this member?")) return;
                  toggle.mutate({ uid: c.id, makeAdmin: !admin });
                }}
                className="gap-2"
              >
                {admin ? <><ShieldOff className="h-4 w-4" /> Revoke admin</> : <><Shield className="h-4 w-4" /> Make admin</>}
              </Button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}