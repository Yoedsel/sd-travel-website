"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { adminApi } from "@/lib/admin-api";
import { ENQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDate, whatsappLink } from "@/lib/utils";
import type { EnquiryDetail } from "@/types/enquiry";
import { Badge, Card, PageHeader, useToast } from "./ui";

export function EnquiryView({ id }: { id: string }) {
  const toast = useToast();
  const [enquiry, setEnquiry] = useState<EnquiryDetail | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi<EnquiryDetail>(`/enquiries/${id}`).then(({ data }) => setEnquiry(data)).catch((e) => toast("error", e.message));
  }, [id, toast]);

  if (!enquiry) return <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted" />;

  async function changeStatus(status: string) {
    setBusy(true);
    try {
      const { data } = await adminApi<EnquiryDetail>(`/enquiries/${id}`, { method: "PATCH", json: { status } });
      setEnquiry(data);
      toast("success", "Status updated");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function addNote(e: FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    try {
      const { data } = await adminApi<EnquiryDetail["notes"][number]>(`/enquiries/${id}/notes`, { method: "POST", json: { note } });
      setEnquiry((en) => (en ? { ...en, notes: [data, ...en.notes] } : en));
      setNote("");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not add note");
    } finally {
      setBusy(false);
    }
  }

  const details: [string, string][] = [
    ["Email", enquiry.email],
    ["Phone", enquiry.phone ?? "—"],
    ["Nationality", enquiry.nationality ?? "—"],
    ["Journey", enquiry.tour?.title ?? "General enquiry"],
    ["Arrival", formatDate(enquiry.arrivalDate)],
    ["Departure", formatDate(enquiry.departureDate)],
    ["Travellers", `${enquiry.adults} adult(s), ${enquiry.children} child(ren)`],
    ["Budget", enquiry.budget ?? "—"],
    ["Source", enquiry.source.replace(/_/g, " ").toLowerCase()],
    ["Received", formatDate(enquiry.createdAt, true)],
  ];

  return (
    <>
      <Link href="/admin/enquiries" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> All enquiries
      </Link>
      <PageHeader
        title={enquiry.fullName}
        description={`Reference ${enquiry.referenceNumber}`}
        actions={
          <>
            <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Your Bhutan journey (${enquiry.referenceNumber})`)}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-navy">
              <Mail className="size-4" /> Email
            </a>
            {enquiry.phone && (
              <>
                <a href={`tel:${enquiry.phone}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-navy"><Phone className="size-4" /> Call</a>
                <a href={whatsappLink(`Kuzuzangpo ${enquiry.fullName}, this is SD Travels regarding your enquiry ${enquiry.referenceNumber}.`, enquiry.phone)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white">
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
              </>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg text-navy">Message</h2>
            <p className="leading-relaxed whitespace-pre-line text-ink/85">{enquiry.message}</p>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg text-navy">Internal notes</h2>
            <form onSubmit={addNote} className="space-y-3">
              <textarea className="field-input" rows={3} placeholder="Add a note visible only to the team…" value={note} onChange={(e) => setNote(e.target.value)} />
              <Button type="submit" size="sm" variant="navy" disabled={busy || !note.trim()}>Add note</Button>
            </form>
            <ul className="mt-6 space-y-4">
              {enquiry.notes.map((n) => (
                <li key={n.id} className="rounded-xl bg-ivory p-4 text-sm">
                  <p className="whitespace-pre-line">{n.note}</p>
                  <p className="mt-2 text-xs text-muted">{n.adminUser?.name ?? "Admin"} · {formatDate(n.createdAt, true)}</p>
                </li>
              ))}
              {enquiry.notes.length === 0 && <li className="text-sm text-muted">No notes yet.</li>}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 font-display text-lg text-navy">Status</h2>
            <select className="field-input" value={enquiry.status} disabled={busy} onChange={(e) => changeStatus(e.target.value)}>
              {Object.entries(ENQUIRY_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg text-navy">Details</h2>
            <dl className="space-y-2.5 text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg text-navy">History</h2>
            <ol className="space-y-3 text-sm">
              {enquiry.statusHistory.map((h) => (
                <li key={h.id} className="flex flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    {h.oldStatus ? <><Badge value={h.oldStatus} /> → </> : "Created as "}
                    <Badge value={h.newStatus} />
                  </span>
                  <span className="text-xs text-muted">{h.adminUser?.name ?? "Website"} · {formatDate(h.createdAt, true)}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
