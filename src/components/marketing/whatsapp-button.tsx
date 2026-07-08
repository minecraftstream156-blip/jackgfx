import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/site-data";

export function WhatsAppButton() {
  return (
    <a
      href={SITE.discord}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on Discord"
      className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#5865F2] text-white shadow-glow hover:scale-105 transition-transform"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}