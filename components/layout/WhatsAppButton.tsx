"use client";

import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/constants";
import { tourWhatsappMessage, whatsappLink } from "@/lib/utils";

/** Floating WhatsApp button with a pre-filled general enquiry message. */
export function WhatsAppButton() {
  if (!SITE.whatsappNumber || SITE.whatsappNumber.startsWith("YOUR_")) return null;
  return (
    <a
      href={whatsappLink(tourWhatsappMessage())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with SD Travels on WhatsApp"
      className="group fixed right-5 bottom-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3.5 text-white shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-[#1ebe5b]"
    >
      <MessageCircle className="size-6" />
      <span className="hidden text-sm font-semibold sm:inline">WhatsApp us</span>
    </a>
  );
}
