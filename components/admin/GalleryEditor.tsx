"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { adminApi } from "@/lib/admin-api";
import { Field, ImageField } from "./fields";
import { useToast } from "./ui";

type Item = { imageUrl: string; altText: string; title: string | null };
type EntityType = "TOUR" | "DESTINATION" | "EXPERIENCE" | "PAGE" | "GENERAL";

/** Ordered image gallery for any entity. Saves the full list in one PUT. */
export function GalleryEditor({ entityType, entityId }: { entityType: EntityType; entityId: string }) {
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [saving, setSaving] = useState(false);
  const query = `?entityType=${entityType}&entityId=${entityId}`;

  useEffect(() => {
    adminApi<Item[]>(`/galleries${query}`)
      .then(({ data }) => setItems(data.map(({ imageUrl, altText, title }) => ({ imageUrl, altText, title }))))
      .catch(() => setItems([]));
  }, [query]);

  async function save() {
    if (!items) return;
    const valid = items.filter((i) => i.imageUrl);
    if (valid.some((i) => i.altText.trim().length < 2)) return toast("error", "Every image needs alt text (for accessibility and SEO)");
    setSaving(true);
    try {
      await adminApi(`/galleries${query}`, { method: "PUT", json: { items: valid } });
      toast("success", "Gallery saved");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not save gallery");
    } finally {
      setSaving(false);
    }
  }

  if (!items) return <Loader2 className="size-5 animate-spin text-muted" />;

  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-line bg-white p-4">
          <ImageField value={item.imageUrl || null} folder={entityType.toLowerCase()} onChange={(v) => setItems(items.map((x, j) => (j === i ? { ...x, imageUrl: v ?? "" } : x)))} />
          <Field label="Alt text">
            <input className="field-input py-2" value={item.altText} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, altText: e.target.value } : x)))} />
          </Field>
          <button type="button" className="text-xs font-semibold text-orange-dark" onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove image</button>
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="button" variant="subtle" size="sm" onClick={() => setItems([...items, { imageUrl: "", altText: "", title: null }])}>Add image</Button>
        <Button type="button" variant="navy" size="sm" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save gallery"}</Button>
      </div>
    </div>
  );
}
