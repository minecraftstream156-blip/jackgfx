import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mail, Ticket, ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/site-data";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_marketing/contact")({
  head: () => ({
    meta: [
      { title: "Contact — JackOG GFX" },
      { name: "description", content: "Reach out on Discord, drop an email, or open a ticket to order a Minecraft thumbnail." },
      { property: "og:title", content: "Contact — JackOG GFX" },
      { property: "og:description", content: "Open a ticket to order a thumbnail." },
    ],
  }),
  component: Contact,
});

function DiscordIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.317 4.369A19.79 19.79 0 0016.558 3c-.164.293-.355.688-.487 1.002a18.28 18.28 0 00-5.144 0A12.51 12.51 0 0010.437 3a19.736 19.736 0 00-3.76 1.369C3.019 9.53 2.037 14.56 2.528 19.51a19.9 19.9 0 006.006 3.03c.487-.665.92-1.373 1.293-2.117-.712-.267-1.394-.598-2.04-.987.171-.126.339-.257.5-.393 3.929 1.833 8.18 1.833 12.062 0 .164.136.331.267.5.393a12.6 12.6 0 01-2.043.988c.373.744.806 1.452 1.293 2.116a19.9 19.9 0 006.01-3.03c.576-5.735-.99-10.72-4.792-15.14zM9.68 16.36c-1.183 0-2.156-1.085-2.156-2.418s.953-2.418 2.156-2.418c1.213 0 2.176 1.095 2.156 2.418 0 1.333-.953 2.418-2.156 2.418zm7.974 0c-1.183 0-2.156-1.085-2.156-2.418s.953-2.418 2.156-2.418c1.213 0 2.176 1.095 2.156 2.418 0 1.333-.943 2.418-2.156 2.418z" />
    </svg>
  );
}

function Contact() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Get in touch</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Let's Connect</h1>
        <p className="mt-4 text-muted-foreground">Reach out on your favorite platform — I reply fastest on Discord.</p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        <Card className="group flex flex-col items-center gap-4 p-8 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-glow">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#5865F2]/15 text-[#5865F2]"><DiscordIcon className="h-7 w-7" /></div>
          <div>
            <h2 className="font-display text-xl font-semibold">Discord</h2>
            <p className="mt-1 text-sm text-muted-foreground">Fastest replies. DM me on Discord — <span className="font-mono text-foreground">{SITE.discordHandle}</span></p>
          </div>
          <Button asChild className="rounded-full bg-[#5865F2] text-white hover:bg-[#4752c4]">
            <a href={SITE.discord} target="_blank" rel="noreferrer">@{SITE.discordHandle} <ArrowUpRight className="ml-1 h-4 w-4" /></a>
          </Button>
        </Card>

        <Card className="group flex flex-col items-center gap-4 p-8 text-center shadow-card transition-all hover:-translate-y-1 hover:shadow-glow">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><Mail className="h-7 w-7" /></div>
          <div>
            <h2 className="font-display text-xl font-semibold">Email</h2>
            <p className="mt-1 text-sm text-muted-foreground">For invoices, partnerships, or long briefs.</p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </Button>
        </Card>

        <Card className="relative flex flex-col items-center gap-4 overflow-hidden bg-gradient-primary p-8 text-center text-primary-foreground shadow-glow">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Ticket className="h-7 w-7" /></div>
          <div>
            <h2 className="font-display text-xl font-semibold">Create a ticket</h2>
            <p className="mt-1 text-sm text-primary-foreground/85">Order a thumbnail, discuss price, and chat live with me.</p>
          </div>
          <Button asChild variant="secondary" className="rounded-full">
            <Link to={signedIn ? "/dashboard/tickets" : "/auth"} search={signedIn ? undefined : { redirect: "/dashboard/tickets" } as any}>
              {signedIn ? "Open a ticket" : "Sign in to start"} <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </div>

      <Card className="mt-12 p-8 text-center shadow-card">
        <h3 className="font-display text-lg font-semibold">How ticket orders work</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in, open a ticket with your video idea and any style references, and I'll reply with a quote inside the ticket chat.
          You can discuss price, revisions, and delivery — all in one place.
        </p>
      </Card>
    </div>
  );
}
