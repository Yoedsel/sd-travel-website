import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { tourWhatsappMessage, whatsappLink } from "@/lib/utils";
import { getPublicSettings } from "@/services/content.service";
import { getTourOptions } from "@/services/tour.service";

export const metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact SD Travels Bhutan by WhatsApp, email or our enquiry form.",
  path: "/contact",
});

export default async function ContactPage() {
  const [s, tours] = await Promise.all([getPublicSettings(), getTourOptions()]);
  const items = [
    s["contact.email"] && { icon: Mail, label: "Email", value: s["contact.email"], href: `mailto:${s["contact.email"]}` },
    s["contact.phone"] && { icon: Phone, label: "Phone", value: s["contact.phone"], href: `tel:${s["contact.phone"].replace(/\s/g, "")}` },
    SITE.whatsappNumber && { icon: MessageCircle, label: "WhatsApp", value: "Chat with our team", href: whatsappLink(tourWhatsappMessage()) },
    s["contact.address"] && { icon: MapPin, label: "Office", value: s["contact.address"] },
    s["contact.hours"] && { icon: Clock, label: "Hours", value: s["contact.hours"] },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero eyebrow="Contact" title="Kuzuzangpo — let's talk" intro="Reach us however suits you best. We reply to every message within 24 hours." />
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-4">
          {items.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
              <Icon className="mt-0.5 size-5 shrink-0 text-orange" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</p>
                {href ? (
                  <a href={href} className="font-medium text-navy hover:text-orange" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {value}
                  </a>
                ) : (
                  <p className="font-medium text-navy">{value}</p>
                )}
              </div>
            </div>
          ))}
        </aside>
        <EnquiryForm tours={tours} />
      </div>
    </>
  );
}
