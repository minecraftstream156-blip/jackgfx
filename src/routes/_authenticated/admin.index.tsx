import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Users, FolderKanban, Inbox, DollarSign } from "lucide-react";
import { formatMoney } from "@/lib/status-utils";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [clients, projects, inquiries, invoices] = await Promise.all([
        supabase.from("user_roles").select("user_id", { count: "exact", head: true }).eq("role", "client"),
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("contact_submissions").select("id", { count: "exact", head: true }).eq("is_handled", false),
        supabase.from("invoices").select("amount_cents,status"),
      ]);
      const revenue = (invoices.data ?? [])
        .filter((i: any) => i.status === "paid")
        .reduce((sum: number, i: any) => sum + (i.amount_cents ?? 0), 0);
      return {
        clients: clients.count ?? 0,
        projects: projects.count ?? 0,
        inquiries: inquiries.count ?? 0,
        revenue,
      };
    },
  });

  const items = [
    { label: "Clients", value: stats?.clients ?? 0, icon: Users, tint: "bg-primary/15 text-primary" },
    { label: "Active projects", value: stats?.projects ?? 0, icon: FolderKanban, tint: "bg-amber-500/15 text-amber-600" },
    { label: "New inquiries", value: stats?.inquiries ?? 0, icon: Inbox, tint: "bg-emerald-500/15 text-emerald-600" },
    { label: "Revenue (paid)", value: formatMoney(stats?.revenue ?? 0), icon: DollarSign, tint: "bg-violet-500/15 text-violet-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Admin overview</h1>
        <p className="mt-1 text-muted-foreground">Studio activity at a glance.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s) => (
          <Card key={s.label} className="p-6 shadow-card">
            <div className={`inline-grid h-10 w-10 place-items-center rounded-xl ${s.tint}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-xs text-muted-foreground">{s.label}</div>
            <div className="mt-1 font-display text-3xl font-semibold">{s.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}