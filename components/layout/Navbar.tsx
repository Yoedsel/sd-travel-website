"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { MAIN_NAV, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/Button";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu after navigation (state adjustment during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        overHero ? "bg-transparent text-white" : "border-b border-line/80 bg-ivory/90 text-navy backdrop-blur-md",
      )}
    >
      <nav className="container-page flex h-18 items-center justify-between gap-6" aria-label="Main">
        <Link href="/" className="flex flex-col leading-none" aria-label={`${SITE.name} home`}>
          <span className="font-display text-2xl font-semibold tracking-tight">SD Travels</span>
          <span className={cn("text-[0.62rem] tracking-[0.35em] uppercase", overHero ? "text-white/70" : "text-orange")}>
            Bhutan
          </span>
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {MAIN_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "relative py-2 text-sm font-medium transition-opacity hover:opacity-100",
                    active ? "opacity-100" : "opacity-80",
                    active && "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-orange",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <Link href="/contact" className={buttonClass({ size: "sm" }, "hidden sm:inline-flex")}>
            Enquire
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "100dvh" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-ivory lg:hidden"
          >
            <ul className="container-page flex flex-col gap-1 pt-6">
              {MAIN_NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block border-b border-line py-4 font-display text-2xl text-navy">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-6">
                <Link href="/contact" className={buttonClass({ size: "lg" }, "w-full")}>
                  Start your enquiry
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
