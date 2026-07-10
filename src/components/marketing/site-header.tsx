import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { NAV, SITE } from "@/lib/site-data";
import { useSiteSettings, s } from "@/hooks/use-site-settings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/jackog-logo.png.asset.json";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const { pathname } = useLocation();
  const settings = useSiteSettings();
  const siteName = s(settings, "site_name", SITE.name);
  const logo = s(settings, "logo_url", logoAsset.url);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled ? "backdrop-blur-xl bg-background/70 border-b border-border" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 group" aria-label={siteName}>
          <img src={logo} alt={siteName} className="h-9 w-9 rounded-lg object-cover shadow-glow" />
          <span className="font-display text-lg font-semibold tracking-tight">{siteName}</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-accent"
              activeProps={{ className: "!text-foreground bg-accent" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to={signedIn ? "/dashboard" : "/auth"}>
              {signedIn ? "Dashboard" : "Sign in"}
            </Link>
          </Button>
          <Button asChild size="sm" className="rounded-full bg-gradient-primary text-primary-foreground shadow-elegant hover:opacity-90">
            <Link to="/contact">
              Start a project <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <button
          className="lg:hidden rounded-lg p-2 hover:bg-accent"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                activeProps={{ className: "!text-foreground bg-accent" }}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link to={signedIn ? "/dashboard" : "/auth"}>
                  {signedIn ? "Dashboard" : "Sign in"}
                </Link>
              </Button>
              <Button asChild size="sm" className="flex-1 bg-gradient-primary text-primary-foreground">
                <Link to="/contact">Start a project</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}