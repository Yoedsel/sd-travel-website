import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { MAIN_NAV, SITE } from "@/lib/constants";
import { getPublicSettings } from "@/services/content.service";

export async function Footer() {
  const s = await getPublicSettings();
  const email = s["contact.email"];
  const phone = s["contact.phone"];

  return (
    <footer className="mt-auto bg-navy text-white/80">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-3xl text-white">SD Travels</p>
          <p className="mt-1 text-xs tracking-[0.35em] text-orange uppercase">Bhutan</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{SITE.description}</p>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold text-white">Explore</p>
          <ul className="space-y-2.5 text-sm">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="text-white/40">Journal — coming soon</li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold text-white">Contact</p>
          <ul className="space-y-3 text-sm">
            {email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-orange" />
                <a href={`mailto:${email}`} className="hover:text-white">{email}</a>
              </li>
            )}
            {phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-orange" />
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-white">{phone}</a>
              </li>
            )}
            {s["contact.address"] && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-orange" />
                <span>{s["contact.address"]}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row">
          <p>© {SITE.name}. All rights reserved.</p>
          <Link href="/privacy-policy" className="hover:text-white">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
