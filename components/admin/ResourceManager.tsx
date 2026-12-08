"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ExternalLink, Loader2, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { adminApi, ApiClientError } from "@/lib/admin-api";
import type { PaginationMeta } from "@/types/api";
import { Field, ImageField, ListEditor, SlugInput } from "./fields";
import { GalleryEditor } from "./GalleryEditor";
import { Badge, Card, ConfirmButton, Drawer, EmptyState, PageHeader, Pagination, useToast } from "./ui";

type Row = Record<string, unknown> & { id: string };
type Values = Record<string, unknown>;

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "longtext" | "number" | "checkbox" | "select" | "status" | "slug" | "image" | "list";
  options?: { value: string; label: string }[];
  slugSource?: string;
  hint?: string;
  half?: boolean;
  imageFolder?: string;
};

export type ColumnDef = { key: string; label: string; render?: (row: Row) => ReactNode };

export type ResourceConfig = {
  title: string;
  description?: string;
  endpoint: string; // e.g. "/destinations"
  singular: string;
  paginated?: boolean;
  fetchDetail?: boolean; // load the full record via GET endpoint/:id before editing
  fields: FieldDef[];
  columns: ColumnDef[];
  defaults: Values;
  gallery?: "DESTINATION" | "EXPERIENCE" | "PAGE";
  publicPath?: (row: Row) => string | null;
};

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

/**
 * Config-driven CRUD screen used for destinations, experiences, categories,
 * pages, testimonials and FAQs. Tours have a dedicated form (relations + itinerary).
 */
export function ResourceManager({ config }: { config: ResourceConfig }) {
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<{ id: string | null; values: Values } | null>(null);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const params = config.paginated ? `?page=${page}&pageSize=20${q ? `&q=${encodeURIComponent(q)}` : ""}` : "";
    const { data, meta } = await adminApi<Row[]>(`${config.endpoint}${params}`);
    setRows(data);
    setMeta(meta);
  }, [config.endpoint, config.paginated, page, q]);

  useEffect(() => {
    const t = setTimeout(() => load().catch((e) => toast("error", e.message)), q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q, toast]);

  async function openEdit(row: Row) {
    setErrors({});
    if (config.fetchDetail) {
      const { data } = await adminApi<Row>(`${config.endpoint}/${row.id}`);
      setEditing({ id: row.id, values: data });
    } else {
      setEditing({ id: row.id, values: row });
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErrors({});
    const payload = Object.fromEntries(config.fields.map((f) => [f.name, editing.values[f.name]]));
    try {
      if (editing.id) {
        await adminApi(`${config.endpoint}/${editing.id}`, { method: "PATCH", json: payload });
        toast("success", `${config.singular} saved`);
      } else {
        const { data } = await adminApi<{ id: string }>(config.endpoint, { method: "POST", json: payload });
        toast("success", `${config.singular} created`);
        setEditing({ id: data.id, values: { ...editing.values, id: data.id } }); // stay open so a gallery can be added
      }
      await load();
    } catch (err) {
      if (err instanceof ApiClientError) setErrors(err.fieldErrors);
      toast("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    try {
      await adminApi(`${config.endpoint}/${id}`, { method: "DELETE" });
      toast("success", `${config.singular} deleted`);
      setEditing(null);
      await load();
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Delete failed");
    }
  }

  const set = (name: string, value: unknown) => setEditing((s) => (s ? { ...s, values: { ...s.values, [name]: value } } : s));

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <Button onClick={() => { setErrors({}); setEditing({ id: null, values: { ...config.defaults } }); }}>
            <Plus className="size-4" /> New {config.singular.toLowerCase()}
          </Button>
        }
      />

      <Card>
        {config.paginated && (
          <div className="border-b border-line p-4">
            <div className="relative max-w-sm">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input className="field-input py-2 pl-9" placeholder="Search…" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
            </div>
          </div>
        )}
        {!rows ? (
          <EmptyState><Loader2 className="mx-auto size-5 animate-spin" /></EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState>No {config.title.toLowerCase()} yet.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
                <tr>
                  {config.columns.map((c) => <th key={c.key} className="px-5 py-3 font-semibold">{c.label}</th>)}
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-ivory/60">
                    {config.columns.map((c) => (
                      <td key={c.key} className="px-5 py-3.5">{c.render ? c.render(row) : String(row[c.key] ?? "—")}</td>
                    ))}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {config.publicPath?.(row) && (
                        <a href={config.publicPath(row)!} target="_blank" rel="noreferrer" className="mr-3 inline-flex text-muted hover:text-navy" aria-label="View on site">
                          <ExternalLink className="size-4" />
                        </a>
                      )}
                      <button onClick={() => openEdit(row).catch((e) => toast("error", e.message))} className="inline-flex items-center gap-1 font-semibold text-navy hover:text-orange">
                        <Pencil className="size-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>

      <Drawer open={!!editing} title={editing?.id ? `Edit ${config.singular.toLowerCase()}` : `New ${config.singular.toLowerCase()}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={onSubmit} className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {config.fields.map((f) => (
                <Field key={f.name} label={f.label} error={errors[f.name]} hint={f.hint} className={f.half ? "" : "sm:col-span-2"}>
                  {renderInput(f, editing.values, set)}
                </Field>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-line pt-5">
              {editing.id ? <ConfirmButton onConfirm={() => remove(editing.id!)}>Delete</ConfirmButton> : <span />}
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </div>
            {config.gallery && editing.id && (
              <div className="border-t border-line pt-6">
                <h3 className="mb-4 font-display text-lg text-navy">Gallery</h3>
                <GalleryEditor entityType={config.gallery} entityId={editing.id} />
              </div>
            )}
          </form>
        )}
      </Drawer>
    </>
  );
}

function renderInput(f: FieldDef, values: Values, set: (name: string, v: unknown) => void) {
  const v = values[f.name];
  switch (f.type) {
    case "textarea":
      return <textarea className="field-input" rows={3} value={(v as string) ?? ""} onChange={(e) => set(f.name, e.target.value)} />;
    case "longtext":
      return <textarea className="field-input font-mono text-[13px]" rows={12} value={(v as string) ?? ""} onChange={(e) => set(f.name, e.target.value)} />;
    case "number":
      return <input type="number" className="field-input" value={(v as number) ?? 0} onChange={(e) => set(f.name, Number(e.target.value))} />;
    case "checkbox":
      return (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-orange" checked={Boolean(v)} onChange={(e) => set(f.name, e.target.checked)} /> Yes
        </label>
      );
    case "status":
    case "select":
      return (
        <select className="field-input" value={(v as string) ?? ""} onChange={(e) => set(f.name, e.target.value || null)}>
          {(f.type === "status" ? STATUS_OPTIONS : f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "slug":
      return <SlugInput value={(v as string) ?? ""} onChange={(x) => set(f.name, x)} source={String(values[f.slugSource ?? "name"] ?? "")} />;
    case "image":
      return <ImageField value={(v as string) ?? null} onChange={(x) => set(f.name, x)} folder={f.imageFolder} />;
    case "list":
      return <ListEditor value={(v as string[]) ?? []} onChange={(x) => set(f.name, x)} />;
    default:
      return <input className="field-input" value={(v as string) ?? ""} onChange={(e) => set(f.name, e.target.value)} />;
  }
}

export const statusColumn: ColumnDef = { key: "status", label: "Status", render: (r) => <Badge value={String(r.status)} /> };
