"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { ENQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { PaginationMeta } from "@/types/api";
import type { EnquiryListItem } from "@/types/enquiry";
import { Badge, Card, EmptyState, PageHeader, Pagination, useToast } from "./ui";

export function EnquiriesTable() {
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status") ?? "";
  const [rows, setRows] = useState<EnquiryListItem[] | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");

  useEffect(() => {
    const qs = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (q) qs.set("q", q);
    if (status) qs.set("status", status);
    const t = setTimeout(() => {
      adminApi<EnquiryListItem[]>(`/enquiries?${qs}`)
        .then(({ data, meta }) => { setRows(data); setMeta(meta); })
        .catch((e) => toast("error", e.message));
    }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [page, q, status, toast]);

  const setStatus = (s: string) => {
    setPage(1);
    router.replace(s ? `/admin/enquiries?status=${s}` : "/admin/enquiries");
  };

  return (
    <>
      <PageHeader title="Enquiries" description="Every website enquiry, with status tracking, notes and history." />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-line p-4">
          <div className="relative min-w-60 flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input className="field-input py-2 pl-9" placeholder="Name, email or reference…" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
          </div>
          <select className="field-input w-48 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(ENQUIRY_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        {!rows ? (
          <EmptyState><Loader2 className="mx-auto size-5 animate-spin" /></EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState>No enquiries match.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Traveller</th>
                  <th className="px-5 py-3">Journey</th>
                  <th className="px-5 py-3">Arrival</th>
                  <th className="px-5 py-3">Party</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((e) => (
                  <tr key={e.id} className="cursor-pointer hover:bg-ivory/60" onClick={() => router.push(`/admin/enquiries/${e.id}`)}>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      <Link href={`/admin/enquiries/${e.id}`} className="text-navy hover:text-orange" onClick={(ev) => ev.stopPropagation()}>{e.referenceNumber}</Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy">{e.fullName}</p>
                      <p className="text-xs text-muted">{e.email}{e.nationality ? ` · ${e.nationality}` : ""}</p>
                    </td>
                    <td className="px-5 py-3.5">{e.tour?.title ?? <span className="text-muted">General</span>}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">{formatDate(e.arrivalDate)}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">{e.adults}A{e.children ? ` + ${e.children}C` : ""}</td>
                    <td className="px-5 py-3.5"><Badge value={e.status} /></td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-muted">{formatDate(e.createdAt, true)}</td>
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
