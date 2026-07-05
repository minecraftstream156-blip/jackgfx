import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { STATUS_LABEL, STATUS_STYLE, INVOICE_STYLE, formatMoney } from "@/lib/status-utils";
import { toast } from "sonner";
import { ArrowLeft, Download, Upload, FileText, MessageSquare, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/projects/$id")({
  component: ProjectDetail,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center">
      <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">{error.message}</p>
    </div>
  ),
  notFoundComponent: () => (
    <div className="p-8 text-center">
      <h1 className="font-display text-2xl font-semibold">Project not found</h1>
    </div>
  ),
});

function ProjectDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: project } = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });
  const { data: updates = [] } = useQuery({
    queryKey: ["project-updates", id],
    queryFn: async () => {
      const { data } = await supabase.from("project_updates").select("*, profiles(full_name)").eq("project_id", id).order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const { data: files = [] } = useQuery({
    queryKey: ["project-files", id],
    queryFn: async () => {
      const { data } = await supabase.from("project_files").select("*, profiles(full_name)").eq("project_id", id).order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const { data: messages = [] } = useQuery({
    queryKey: ["project-messages", id],
    queryFn: async () => {
      const { data } = await supabase.from("project_messages").select("*, profiles(full_name, avatar_url)").eq("project_id", id).order("created_at", { ascending: true });
      return data ?? [];
    },
    refetchInterval: 5000,
  });
  const { data: invoices = [] } = useQuery({
    queryKey: ["project-invoices", id],
    queryFn: async () => {
      const { data } = await supabase.from("invoices").select("*").eq("project_id", id).order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const sendMessage = useMutation({
    mutationFn: async (body: string) => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const { error } = await supabase.from("project_messages").insert({ project_id: id, author_id: u.user.id, body });
      if (error) throw error;
    },
    onSuccess: () => {
      setMessage("");
      qc.invalidateQueries({ queryKey: ["project-messages", id] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const uploadFile = useMutation({
    mutationFn: async (file: File) => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const path = `${id}/${crypto.randomUUID()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("project-files").upload(path, file);
      if (upErr) throw upErr;
      const { error } = await supabase.from("project_files").insert({
        project_id: id,
        uploader_id: u.user.id,
        name: file.name,
        storage_path: path,
        size_bytes: file.size,
        mime_type: file.type,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("File uploaded");
      qc.invalidateQueries({ queryKey: ["project-files", id] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  async function download(path: string, name: string) {
    const { data, error } = await supabase.storage.from("project-files").createSignedUrl(path, 60);
    if (error || !data) return toast.error("Could not generate download link");
    const a = document.createElement("a");
    a.href = data.signedUrl;
    a.download = name;
    a.click();
  }

  async function requestAction(kind: "approve" | "revise") {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const body = kind === "approve" ? "The client approved this milestone." : "The client requested revisions.";
    const { error } = await supabase.from("project_messages").insert({ project_id: id, author_id: u.user.id, body });
    if (error) return toast.error(error.message);
    toast.success(kind === "approve" ? "Approval sent" : "Revision request sent");
    qc.invalidateQueries({ queryKey: ["project-messages", id] });
  }

  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  if (!project) return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-8">
      <Link to="/dashboard/projects" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> All projects
      </Link>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">{project.title}</h1>
            {project.description && <p className="mt-2 max-w-2xl text-muted-foreground">{project.description}</p>}
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[project.status]}`}>{STATUS_LABEL[project.status]}</span>
        </div>
        <Card className="mt-6 p-6 shadow-card">
          <div className="flex items-center justify-between text-sm">
            <span>Progress</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="mt-2 h-2.5" />
          <div className="mt-4 flex flex-wrap gap-6 text-sm text-muted-foreground">
            {project.due_date && <div>Due <span className="text-foreground font-medium">{new Date(project.due_date).toLocaleDateString()}</span></div>}
            {project.budget_cents != null && <div>Budget <span className="text-foreground font-medium">{formatMoney(project.budget_cents)}</span></div>}
          </div>
          <div className="mt-6 flex gap-2">
            <Button size="sm" variant="outline" onClick={() => requestAction("approve")}>
              <CheckCircle2 className="mr-1.5 h-4 w-4" /> Approve milestone
            </Button>
            <Button size="sm" variant="outline" onClick={() => requestAction("revise")}>
              <AlertCircle className="mr-1.5 h-4 w-4" /> Request revision
            </Button>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="timeline">
        <TabsList>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="mt-6">
          {updates.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground shadow-card">No updates yet.</Card>
          ) : (
            <div className="space-y-4">
              {updates.map((u: any) => (
                <Card key={u.id} className="p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{u.title}</div>
                    <div className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleString()}</div>
                  </div>
                  {u.body && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{u.body}</p>}
                  {u.profiles?.full_name && <div className="mt-2 text-xs text-muted-foreground">by {u.profiles.full_name}</div>}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="files" className="mt-6 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadFile.mutate(f);
              e.target.value = "";
            }}
          />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploadFile.isPending}>
            <Upload className="mr-2 h-4 w-4" /> {uploadFile.isPending ? "Uploading…" : "Upload file"}
          </Button>
          {files.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground shadow-card">No files yet.</Card>
          ) : (
            <Card className="divide-y divide-border shadow-card">
              {files.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{f.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {f.size_bytes ? `${(f.size_bytes / 1024).toFixed(1)} KB · ` : ""}
                        {new Date(f.created_at).toLocaleDateString()}
                        {f.profiles?.full_name ? ` · by ${f.profiles.full_name}` : ""}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => download(f.storage_path, f.name)}>
                    <Download className="mr-1.5 h-4 w-4" /> Download
                  </Button>
                </div>
              ))}
            </Card>
          )}
        </TabsContent>

        <TabsContent value="messages" className="mt-6">
          <Card className="flex h-[500px] flex-col shadow-card">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <div className="grid h-full place-items-center text-muted-foreground">
                  <div className="text-center">
                    <MessageSquare className="mx-auto h-8 w-8" />
                    <p className="mt-2 text-sm">Start the conversation.</p>
                  </div>
                </div>
              ) : messages.map((m: any) => (
                <div key={m.id} className="max-w-[80%] rounded-2xl bg-accent px-4 py-2.5 text-sm">
                  <div className="text-xs font-medium text-primary">{m.profiles?.full_name ?? "User"}</div>
                  <div className="mt-0.5 whitespace-pre-wrap">{m.body}</div>
                  <div className="mt-1 text-[10px] text-muted-foreground">{new Date(m.created_at).toLocaleString()}</div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); if (message.trim()) sendMessage.mutate(message.trim()); }}
              className="flex gap-2 border-t border-border p-3"
            >
              <Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message…" />
              <Button type="submit" disabled={sendMessage.isPending || !message.trim()}>Send</Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="mt-6">
          {invoices.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground shadow-card">No invoices yet.</Card>
          ) : (
            <Card className="divide-y divide-border shadow-card">
              {invoices.map((inv: any) => (
                <div key={inv.id} className="flex items-center justify-between p-4">
                  <div>
                    <div className="font-medium">{inv.invoice_number ?? `Invoice ${inv.id.slice(0, 8)}`}</div>
                    <div className="text-xs text-muted-foreground">
                      {inv.due_date ? `Due ${new Date(inv.due_date).toLocaleDateString()}` : "No due date"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{formatMoney(inv.amount_cents, inv.currency)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${INVOICE_STYLE[inv.status]}`}>{inv.status}</span>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}