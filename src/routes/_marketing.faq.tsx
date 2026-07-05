import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ } from "@/lib/site-data";

export const Route = createFileRoute("/_marketing/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — JackOG GFX" },
      { name: "description", content: "Common questions about working with JackOG GFX." },
      { property: "og:title", content: "FAQ — JackOG GFX" },
      { property: "og:description", content: "Common questions about working with JackOG GFX." },
    ],
  }),
  component: Faq,
});

function Faq() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">FAQ</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">Questions, answered.</h1>
      <Accordion type="single" collapsible className="mt-12">
        {FAQ.map((f, i) => (
          <AccordionItem key={i} value={`i-${i}`}>
            <AccordionTrigger className="text-left text-base font-medium">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}