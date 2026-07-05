import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/status-utils";

export const Route = createFileRoute("/_authenticated/dashboard/projects")({
  component: ProjectsList,
});

function ProjectsList() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["my-projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Your projects</h1>
      {isLoading ? <div className="text-sm text-muted-foreground">Loading…</div> : data.length === 0 ? (
        <Card className="p-10 text-center text-muted-foreground shadow-card">No projects yet.</Card>
      ) : (
        <div className="grid gap-4">
          {data.map((p) => (
            <Link key={p.id} to="/dashboard/projects/$id" params={{ id: p.id }}>
              <Card className="p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-elegant">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                    {p.description && <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>}
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                </div>
                <Progress value={p.progress} className="mt-4 h-2" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}