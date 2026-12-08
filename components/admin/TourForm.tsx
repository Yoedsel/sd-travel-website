"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { adminApi, ApiClientError } from "@/lib/admin-api";
import type { AdminTour, ItineraryDay } from "@/types/tour";
import { Field, ImageField, ListEditor, MultiCheck, SlugInput } from "./fields";
import { GalleryEditor } from "./GalleryEditor";
import { Card, ConfirmButton, PageHeader, useToast } from "./ui";

type Lookups = {
  categories: { id: string; name: string }[];
  destinations: { id: string; name: string; status: string }[];
  experiences: { id: string; name: string; status: string }[];
};

type FormValues = Omit<AdminTour, "id" | "gallery" | "updatedAt">;

const EMPTY: FormValues = {
  title: "",
  slug: "",
  categoryId: null,
  shortDescription: "",
  description: "",
  durationDays: 5,
  durationNights: 4,
  highlights: [],
  inclusions: [],
  exclusions: [],
  featuredImage: null,
  isFeatured: false,
  sortOrder: 0,
  status: "DRAFT",
  metaTitle: "",
  metaDescription: "",
  destinationIds: [],
  experienceIds: [],
  itinerary: [],
};

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="p-6">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </Card>
  );
}

export function TourForm({ tourId }: { tourId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<FormValues | null>(tourId ? null : EMPTY);
  const [lookups, setLookups] = useState<Lookups>({ categories: [], destinations: [], experiences: [] });
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi<Lookups>("/lookups").then(({ data }) => setLookups(data)).catch(() => {});
    if (tourId) {
      adminApi<AdminTour>(`/tours/${tourId}`)
        .then(({ data }) => {
          const rest: Partial<AdminTour> = { ...data };
          delete rest.id;
          delete rest.gallery;
          delete rest.updatedAt;
          setValues({ ...(rest as FormValues), metaTitle: data.metaTitle ?? "", metaDescription: data.metaDescription ?? "" });
        })
        .catch((e) => toast("error", e.message));
    }
  }, [tourId, toast]);

  if (!values) return <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted" />;

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setValues((v) => (v ? { ...v, [key]: value } : v));
  const setDay = (i: number, patch: Partial<ItineraryDay>) => set("itinerary", values.itinerary.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!values) return;
    setSaving(true);
    setErrors({});
    const payload = { ...values, itinerary: values.itinerary.map((d, i) => ({ ...d, dayNumber: i + 1 })) };
    try {
      if (tourId) {
        await adminApi(`/tours/${tourId}`, { method: "PATCH", json: payload });
        toast("success", "Tour saved");
      } else {
        const { data } = await adminApi<{ id: string }>("/tours", { method: "POST", json: payload });
        toast("success", "Tour created");
        router.replace(`/admin/tours/${data.id}`);
      }
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    try {
      await adminApi(`/tours/${tourId}`, { method: "DELETE" });
      toast("success", "Tour deleted");
      router.replace("/admin/tours");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <form onSubmit={onSubmit} className="pb-24">
      <Link href="/admin/tours" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-navy">
        <ArrowLeft className="size-4" /> All tours
      </Link>
      <PageHeader
        title={tourId ? values.title || "Edit tour" : "New tour"}
        actions={
          tourId && values.status === "PUBLISHED" ? (
            <a href={`/tours/${values.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-navy">
              View on site <ExternalLink className="size-4" />
            </a>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <Section title="Basics">
            <Field label="Title" error={errors.title}>
              <input className="field-input" value={values.title} onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field label="URL slug" error={errors.slug} hint={`/tours/${values.slug || "…"}`}>
              <SlugInput value={values.slug} onChange={(v) => set("slug", v)} source={values.title} />
            </Field>
            <Field label="Short description" error={errors.shortDescription} hint="Shown on cards and as the intro line.">
              <textarea className="field-input" rows={2} value={values.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
            </Field>
            <Field label="Full description" error={errors.description} hint="Blank line = new paragraph, '## ' = heading, '- ' = bullet.">
              <textarea className="field-input" rows={8} value={values.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
          </Section>

          <Section title="Highlights, inclusions & exclusions">
            <Field label="Highlights" error={errors.highlights}><ListEditor value={values.highlights} onChange={(v) => set("highlights", v)} /></Field>
            <Field label="Included services" error={errors.inclusions}><ListEditor value={values.inclusions} onChange={(v) => set("inclusions", v)} /></Field>
            <Field label="Excluded services" error={errors.exclusions}><ListEditor value={values.exclusions} onChange={(v) => set("exclusions", v)} /></Field>
          </Section>

          <Section title="Day-by-day itinerary" description="Days are numbered automatically in the order shown.">
            {values.itinerary.map((day, i) => (
              <div key={i} className="rounded-xl border border-line bg-ivory/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="eyebrow">Day {i + 1}</span>
                  <button type="button" onClick={() => set("itinerary", values.itinerary.filter((_, j) => j !== i))} className="text-orange-dark" aria-label={`Remove day ${i + 1}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className="field-input py-2 sm:col-span-2" placeholder="Title" value={day.title} onChange={(e) => setDay(i, { title: e.target.value })} />
                  <textarea className="field-input sm:col-span-2" rows={3} placeholder="Description" value={day.description} onChange={(e) => setDay(i, { description: e.target.value })} />
                  <input className="field-input py-2" placeholder="Accommodation / overnight" value={day.accommodation ?? ""} onChange={(e) => setDay(i, { accommodation: e.target.value })} />
                  <input className="field-input py-2" placeholder="Meals (e.g. B, L, D)" value={day.meals ?? ""} onChange={(e) => setDay(i, { meals: e.target.value })} />
                </div>
              </div>
            ))}
            {errors.itinerary && <p className="field-error">Check every day has a title and description.</p>}
            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => set("itinerary", [...values.itinerary, { dayNumber: values.itinerary.length + 1, title: "", description: "", accommodation: null, meals: null }])}
            >
              <Plus className="size-4" /> Add day
            </Button>
          </Section>

          <Section title="Destinations & experiences">
            <Field label="Destinations visited"><MultiCheck options={lookups.destinations} value={values.destinationIds} onChange={(v) => set("destinationIds", v)} /></Field>
            <Field label="Experiences included"><MultiCheck options={lookups.experiences} value={values.experienceIds} onChange={(v) => set("experienceIds", v)} /></Field>
          </Section>

          <Section title="Search engine optimisation">
            <Field label="SEO title" error={errors.metaTitle} hint={`${(values.metaTitle ?? "").length}/60`}>
              <input className="field-input" value={values.metaTitle ?? ""} onChange={(e) => set("metaTitle", e.target.value)} />
            </Field>
            <Field label="SEO description" error={errors.metaDescription} hint={`${(values.metaDescription ?? "").length}/160`}>
              <textarea className="field-input" rows={2} value={values.metaDescription ?? ""} onChange={(e) => set("metaDescription", e.target.value)} />
            </Field>
          </Section>

          {tourId && (
            <Section title="Gallery">
              <GalleryEditor entityType="TOUR" entityId={tourId} />
            </Section>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Section title="Publishing">
            <Field label="Status" error={errors.status}>
              <select className="field-input" value={values.status} onChange={(e) => set("status", e.target.value as FormValues["status"])}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-orange" checked={values.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} />
              Feature on the home page
            </label>
            <Field label="Sort order"><input type="number" className="field-input" value={values.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} /></Field>
            <Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : tourId ? "Save changes" : "Create tour"}</Button>
            {tourId && <ConfirmButton onConfirm={remove}>Delete tour</ConfirmButton>}
          </Section>

          <Section title="Details">
            <Field label="Category" error={errors.categoryId}>
              <select className="field-input" value={values.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value || null)}>
                <option value="">Uncategorised</option>
                {lookups.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Days" error={errors.durationDays}><input type="number" min={1} className="field-input" value={values.durationDays} onChange={(e) => set("durationDays", Number(e.target.value))} /></Field>
              <Field label="Nights" error={errors.durationNights}><input type="number" min={0} className="field-input" value={values.durationNights} onChange={(e) => set("durationNights", Number(e.target.value))} /></Field>
            </div>
            <Field label="Featured image" error={errors.featuredImage}>
              <ImageField value={values.featuredImage} onChange={(v) => set("featuredImage", v)} folder="tours" />
            </Field>
          </Section>
        </div>
      </div>
    </form>
  );
}
