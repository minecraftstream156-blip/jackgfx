import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, FolderKanban, Bell, LogOut, Shield, MessageSquare, Users, Palette, Inbox, FileText, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/site-data";

export function DashboardShell({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { pathname } = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      setIsAdmin(!!data?.some((r) => r.role === "admin"));
    })();
  }, []);
  useEffect(() => setMobileOpen(false), [pathname]);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const clientNav = [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/dashboard/projects", label: "Projects", icon: FolderKanban },
    { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
  ];
  const adminNav = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/admin/clients", label: "Clients", icon: Users },
    { to: "/admin/projects", label: "Projects", icon: FolderKanban },
    { to: "/admin/portfolio", label: "Portfolio", icon: Palette },
    { to: "/admin/contact", label: "Inquiries", icon: Inbox },
    { to: "/admin/blog", label: "Blog", icon: FileText },
  ];
  const nav = admin ? adminNav : clientNav;

  return (
    <div className="min-h-dvh bg-background">
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}>
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary font-display font-bold">J</span>
            <span className="font-display font-semibold">{SITE.name}</span>
          </Link>
          <button className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={n.exact ? { exact: true } : undefined}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              activeProps={{ className: "!text-sidebar-foreground bg-sidebar-accent" }}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
          {isAdmin && !admin && (
            <Link to="/admin" className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-primary hover:bg-sidebar-accent">
              <Shield className="h-4 w-4" /> Admin panel
            </Link>
          )}
          {admin && (
            <Link to="/dashboard" className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent">
              <MessageSquare className="h-4 w-4" /> Client view
            </Link>
          )}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-sidebar-border">
          <Button variant="ghost" onClick={signOut} className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent">
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur px-4 lg:px-8">
          <button className="lg:hidden rounded-lg p-2 hover:bg-accent" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="ml-auto text-xs text-muted-foreground">
            {admin ? "Admin panel" : "Client portal"}
          </div>
        </header>
        <div className="p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
}