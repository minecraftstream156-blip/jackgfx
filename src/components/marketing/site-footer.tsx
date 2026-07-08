import { Link } from "@tanstack/react-router";
import { NAV, SITE } from "@/lib/site-data";
import { Instagram, Youtube, MessageCircle } from "lucide-react";
import logoAsset from "@/assets/jackog-logo.png.asset.json";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-sidebar text-sidebar-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <img src={logoAsset.url} alt={SITE.name} className="h-9 w-9 rounded-lg" />
              <span className="font-display text-lg font-semibold">{SITE.name}</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-sidebar-foreground/70">
              {SITE.description}
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { href: SITE.socials.discord, Icon: MessageCircle, label: "Discord" },
                { href: SITE.socials.instagram, Icon: Instagram, label: "Instagram" },
                { href: SITE.socials.youtube, Icon: Youtube, label: "YouTube" },
              ].map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-sidebar-border hover:bg-sidebar-accent transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">Navigate</div>
            <ul className="mt-4 space-y-2 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-primary text-sidebar-foreground/80">{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">Contact</div>
            <ul className="mt-4 space-y-2 text-sm text-sidebar-foreground/80">
              <li>{SITE.email}</li>
              <li>Discord: {SITE.discordHandle}</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-sidebar-border pt-6 text-xs text-sidebar-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
          <span>{SITE.crafted}</span>
        </div>
      </div>
    </footer>
  );
}