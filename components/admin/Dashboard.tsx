"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Compass, Inbox, MapPin, MessageSquareQuote, Sparkles, TrendingUp } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { ENQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Badge, Card, EmptyState, PageHeader } from "./ui";

type Stats = {
  enquiries: { total: number; new: number; last30Days: number; byStatus: Record<string, number> };
  content: { publishedTours: number; draftTours: number; destinations: number; experiences: number; testimonials: number };
  recentEnquiries: { id: string; referenceNumber: string; fullName: string; status: string; createdAt: string; tour: { title: string } | null }[];
};

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    adminApi<Stats>("/dashboard").then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  const tiles = stats
    ? [
        { label: "New enquiries", value: stats.enquiries.new, icon: Inbox, href: "/admin/enquiries?status=NEW", accent: true },
        { label: "Enquiries (30 days)", value: stats.enquiries.last30Days, icon: TrendingUp, href: "/admin/enquiries" },
        { label: "Total enquiries", value: stats.enquiries.total, icon: Inbox, href: "/admin/enquiries" },
        { label: "Published tours", value: stats.content.publishedTours, icon: Compass, href: "/admin/tours", sub: `${stats.content.draftTours} drafts` },
        { label: "Destinations", value: stats.content.destinations, icon: MapPin, href: "/admin/destinations" },
        { label: "Experiences", value: stats.content.experiences, icon: Sparkles, href: "/admin/experiences" },
        { label: "Live testimonials", value: stats.content.testimonials, icon: MessageSquareQuote, href: "/admin/testimonials" },
      ]
    : [];

  return (
    <>
      <PageHeader title="Dashboard" description="Enquiries and content at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats
          ? tiles.map((t) => (
              <Link key={t.label} href={t.href} className={`rounded-2xl border p-5 transition hover:shadow-md ${t.accent ? "border-orange/30 bg-orange/5" : "border-line bg-white"}`}>
                <t.icon className={`size-5 ${t.accent ? "text-orange" : "text-muted"}`} />
                <p className="mt-3 font-display text-3xl text-navy">{t.value}</p>
                <p className="text-sm text-muted">{t.label}</p>
                {"sub" in t && t.sub && <p className="mt-1 text-xs text-muted/70">{t.sub}</p>}
              </Link>
            ))
          : Array.from({ length: 4 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-line/50" />)}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg text-navy">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-orange">View all</Link>
          </div>
          {stats?.recentEnquiries.length === 0 && <EmptyState>No enquiries yet.</EmptyState>}
          <ul className="divide-y divide-line">
            {stats?.recentEnquiries.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries/${e.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-ivory/60">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy">{e.fullName}</p>
                    <p className="truncate text-xs text-muted">{e.referenceNumber} · {e.tour?.title ?? "General enquiry"} · {formatDate(e.createdAt)}</p>
                  </div>
                  <Badge value={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-display text-lg text-navy">Pipeline</h2>
          <ul className="space-y-2.5 text-sm">
            {Object.entries(ENQUIRY_STATUS_LABELS).map(([key, label]) => (
              <li key={key} className="flex items-center justify-between">
                <Link href={`/admin/enquiries?status=${key}`} className="hover:text-orange">{label}</Link>
                <span className="font-semibold text-navy">{stats?.enquiries.byStatus[key] ?? 0}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
