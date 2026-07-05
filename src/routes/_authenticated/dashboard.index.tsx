import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/status-utils";
import { FolderKanban, Clock, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: Overview,
});

function Overview() {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["my-projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const { data: profile } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
      return data;
    },
  });

  const active = projects.filter((p) => p.status !== "completed").length;
  const done = projects.filter((p) => p.status === "completed").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Welcome{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-1 text-muted-foreground">Your projects and activity, at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary"><FolderKanban className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Total projects</div>
              <div className="font-display text-2xl font-semibold">{projects.length}</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-600"><Clock className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Active</div>
              <div className="font-display text-2xl font-semibold">{active}</div>
            </div>
          </div>
        </Card>
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600"><CheckCircle2 className="h-5 w-5" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Completed</div>
              <div className="font-display text-2xl font-semibold">{done}</div>
            </div>
          </div>
        </Card>
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Your projects</h2>
        {isLoading ? (
          <div className="mt-6 text-sm text-muted-foreground">Loading…</div>
        ) : projects.length === 0 ? (
          <Card className="mt-6 p-10 text-center shadow-card">
            <p className="text-muted-foreground">No projects yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">Once we kick off a project, it'll appear here.</p>
          </Card>
        ) : (
          <div className="mt-6 grid gap-4">
            {projects.map((p) => (
              <Link key={p.id} to="/dashboard/projects/$id" params={{ id: p.id }} className="block">
                <Card className="p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-elegant">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                      {p.description && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.description}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[p.status]}`}>
                      {STATUS_LABEL[p.status]}
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Progress</span>
                      <span>{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} className="mt-1.5 h-2" />
                  </div>
                  {p.due_date && (
                    <div className="mt-3 text-xs text-muted-foreground">Due {new Date(p.due_date).toLocaleDateString()}</div>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}