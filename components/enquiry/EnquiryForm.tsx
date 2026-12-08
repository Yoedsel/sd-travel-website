"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { enquiryCreateSchema } from "@/lib/validations/enquiry.schema";
import type { ApiResponse } from "@/types/api";
import type { EnquirySubmitResult } from "@/types/enquiry";

type FieldErrors = Partial<Record<string, string[]>>;

export function EnquiryForm({
  tours,
  defaultTourSlug,
}: {
  tours: { slug: string; title: string }[];
  defaultTourSlug?: string;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    // Same Zod schema as the server → instant feedback, single source of truth.
    const parsed = enquiryCreateSchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      const body = (await res.json()) as ApiResponse<EnquirySubmitResult>;
      if (!body.success) {
        if (body.error.details) setErrors(body.error.details as FieldErrors);
        setFormError(body.error.message);
        return;
      }
      setReference(body.data.referenceNumber);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError("We couldn't send your enquiry. Please check your connection or contact us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-[var(--radius-card)] border border-line bg-white p-10 text-center" role="status">
        <CheckCircle2 className="mx-auto size-12 text-orange" />
        <h2 className="mt-4 text-3xl font-medium">Thank you — kadrinchey!</h2>
        <p className="mt-3 text-muted">
          Your enquiry has been received. A travel designer will reply within 24 hours.
          <br />
          Your reference is <strong className="text-navy">{reference}</strong>.
        </p>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name]?.[0] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]![0]}
      </p>
    ) : null;

  const aria = (name: string) => ({
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-[var(--radius-card)] border border-line bg-white p-6 sm:p-10">
      {/* Honeypot — hidden from people, tempting for bots */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="field-label">Full name *</label>
          <input id="fullName" name="fullName" autoComplete="name" required className="field-input" {...aria("fullName")} />
          {err("fullName")}
        </div>
        <div>
          <label htmlFor="email" className="field-label">Email *</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="field-input" {...aria("email")} />
          {err("email")}
        </div>
        <div>
          <label htmlFor="phone" className="field-label">Phone / WhatsApp</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="field-input" {...aria("phone")} />
          {err("phone")}
        </div>
        <div>
          <label htmlFor="nationality" className="field-label">Nationality</label>
          <input id="nationality" name="nationality" autoComplete="country-name" className="field-input" {...aria("nationality")} />
          {err("nationality")}
        </div>
      </div>

      <div>
        <label htmlFor="tourSlug" className="field-label">Journey of interest</label>
        <select id="tourSlug" name="tourSlug" defaultValue={defaultTourSlug ?? ""} className="field-input">
          <option value="">Not sure yet — help me plan</option>
          {tours.map((t) => (
            <option key={t.slug} value={t.slug}>{t.title}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="arrivalDate" className="field-label">Preferred arrival</label>
          <input id="arrivalDate" name="arrivalDate" type="date" className="field-input" {...aria("arrivalDate")} />
          {err("arrivalDate")}
        </div>
        <div>
          <label htmlFor="departureDate" className="field-label">Preferred departure</label>
          <input id="departureDate" name="departureDate" type="date" className="field-input" {...aria("departureDate")} />
          {err("departureDate")}
        </div>
        <div>
          <label htmlFor="adults" className="field-label">Adults *</label>
          <input id="adults" name="adults" type="number" min={1} max={50} defaultValue={2} className="field-input" {...aria("adults")} />
          {err("adults")}
        </div>
        <div>
          <label htmlFor="children" className="field-label">Children</label>
          <input id="children" name="children" type="number" min={0} max={50} defaultValue={0} className="field-input" {...aria("children")} />
          {err("children")}
        </div>
      </div>

      <div>
        <label htmlFor="budget" className="field-label">Budget (optional)</label>
        <select id="budget" name="budget" defaultValue="" className="field-input">
          <option value="">Prefer not to say</option>
          <option>Comfort (3★)</option>
          <option>Premium (4★)</option>
          <option>Luxury (5★ / boutique lodges)</option>
        </select>
      </div>

      <div>
        <label htmlFor="message" className="field-label">Tell us about your trip *</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Interests, pace, special occasions, festivals you'd like to see…"
          className="field-input resize-y"
          {...aria("message")}
        />
        {err("message")}
      </div>

      {formError && (
        <p className="rounded-xl bg-orange/10 px-4 py-3 text-sm text-orange-dark" role="alert">{formError}</p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">We reply within 24 hours. Your details are only used to plan your journey.</p>
        <div className="flex gap-3">
          <WhatsAppLink />
          <Button type="submit" size="md" disabled={submitting}>
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {submitting ? "Sending…" : "Send enquiry"}
          </Button>
        </div>
      </div>
    </form>
  );
}
