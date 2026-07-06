import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_marketing/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — JackOG GFX" },
      { name: "description", content: "Common questions about ordering Minecraft thumbnails from JackOG GFX." },
      { property: "og:title", content: "FAQ — JackOG GFX" },
      { property: "og:description", content: "Common questions." },
    ],
  }),
  component: Faq,
});

function Faq() {
  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ["faqs"],
    queryFn: async () => {
      const { data } = await supabase.from("faqs").select("id,question,answer").eq("is_published", true).order("sort_order");
      return data ?? [];
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">FAQ</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Questions, answered.</h1>

      {isLoading ? (
        <div className="mt-12 text-muted-foreground">Loading…</div>
      ) : faqs.length === 0 ? (
        <Card className="mt-12 p-10 text-center text-muted-foreground shadow-card">No FAQs published yet.</Card>
      ) : (
        <Accordion type="single" collapsible className="mt-12">
          {faqs.map((f: any) => (
            <AccordionItem key={f.id} value={f.id}>
              <AccordionTrigger className="text-left text-base font-medium">{f.question}</AccordionTrigger>
              <AccordionContent className="whitespace-pre-line text-muted-foreground">{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
