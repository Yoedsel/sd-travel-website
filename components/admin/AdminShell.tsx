"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Settings,
  Sparkles,
} from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import { ToastProvider } from "./ui";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { section: "Content" },
  { href: "/admin/tours", label: "Tours", icon: Compass },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
  { href: "/admin/experiences", label: "Experiences", icon: Sparkles },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { section: "System" },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

type Me = { id: string; name: string; email: string };

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    adminApi<Me>("/auth/me").then(({ data }) => setMe(data)).catch(() => {});
  }, []);

  // Close the menu after navigation (state adjustment during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  async function logout() {
    await adminApi("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <ToastProvider>
      <div className="min-h-svh bg-ivory lg:pl-64">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white/80 transition-transform lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="px-6 py-6">
            <p className="font-display text-2xl text-white">SD Travels</p>
            <p className="text-[0.65rem] tracking-[0.3em] text-orange uppercase">Content studio</p>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Admin">
            {NAV.map((item, i) =>
              "section" in item ? (
                <p key={i} className="px-3 pt-6 pb-2 text-[0.65rem] font-semibold tracking-[0.2em] text-white/40 uppercase">{item.section}</p>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                    pathname.startsWith(item.href) ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white",
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="border-t border-white/10 p-4 text-sm">
            <p className="truncate font-semibold text-white">{me?.name ?? "…"}</p>
            <p className="truncate text-xs text-white/50">{me?.email}</p>
            <div className="mt-3 flex gap-2">
              <a href="/" target="_blank" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20">
                <ExternalLink className="size-3.5" /> View site
              </a>
              <button onClick={logout} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20">
                <LogOut className="size-3.5" /> Log out
              </button>
            </div>
          </div>
        </aside>

        {open && <button className="fixed inset-0 z-30 bg-navy/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu" />}

        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
          <span className="font-display text-lg text-navy">SD Travels CMS</span>
          <BookOpen className="ml-auto size-4 text-muted" aria-hidden />
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </ToastProvider>
  );
}
