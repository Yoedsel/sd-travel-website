"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, Plus, Search, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { adminApi } from "@/lib/admin-api";
import { formatDate, formatDuration } from "@/lib/utils";
import type { PaginationMeta } from "@/types/api";
import { Badge, Card, EmptyState, PageHeader, Pagination, useToast } from "./ui";

type Row = {
  id: string;
  title: string;
  slug: string;
  status: string;
  isFeatured: boolean;
  durationDays: number;
  durationNights: number;
  updatedAt: string;
  category: { name: string } | null;
  _count: { enquiries: number };
};

export function ToursTable() {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "20" });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    const t = setTimeout(() => {
      adminApi<Row[]>(`/tours?${params}`)
        .then(({ data, meta }) => { setRows(data); setMeta(meta); })
        .catch((e) => toast("error", e.message));
    }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [page, q, status, toast]);

  return (
    <>
      <PageHeader
        title="Tours"
        description="No prices are stored or shown — every tour is quotation-based."
        actions={<ButtonLink href="/admin/tours/new"><Plus className="size-4" /> New tour</ButtonLink>}
      />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-line p-4">
          <div className="relative min-w-60 flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input className="field-input py-2 pl-9" placeholder="Search tours…" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
          </div>
          <select className="field-input w-44 py-2" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
            <option value="">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        {!rows ? (
          <EmptyState><Loader2 className="mx-auto size-5 animate-spin" /></EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState>No tours found.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Tour</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Enquiries</th>
                  <th className="px-5 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((t) => (
                  <tr key={t.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/tours/${t.id}`} className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-orange">
                        {t.isFeatured && <Star className="size-3.5 fill-orange text-orange" aria-label="Featured" />}
                        {t.title}
                      </Link>
                      <p className="text-xs text-muted">/tours/{t.slug}</p>
                    </td>
                    <td className="px-5 py-3.5">{t.category?.name ?? "—"}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">{formatDuration(t.durationDays, t.durationNights)}</td>
                    <td className="px-5 py-3.5"><Badge value={t.status} /></td>
                    <td className="px-5 py-3.5">{t._count.enquiries}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-muted">{formatDate(t.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>
    </>
  );
}
