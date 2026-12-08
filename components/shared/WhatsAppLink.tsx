import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/constants";
import { tourWhatsappMessage, whatsappLink } from "@/lib/utils";
import { buttonClass } from "@/components/ui/Button";

/** Inline WhatsApp CTA; pass tourTitle for a tour-specific pre-filled message. */
export function WhatsAppLink({
  tourTitle,
  variant = "outline",
  size = "md",
  className,
}: {
  tourTitle?: string;
  variant?: "outline" | "ghostLight" | "subtle";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  if (!SITE.whatsappNumber || SITE.whatsappNumber.startsWith("YOUR_")) return null;
  return (
    <a
      href={whatsappLink(tourWhatsappMessage(tourTitle))}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass({ variant, size }, className)}
    >
      <MessageCircle className="size-4" />
      WhatsApp
    </a>
  );
}
