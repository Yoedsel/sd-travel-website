"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { adminApi } from "@/lib/admin-api";
import { Card, PageHeader, useToast } from "./ui";

type Setting = { settingKey: string; settingValue: string; isPublic: boolean };

const LABELS: Record<string, string> = {
  "contact.email": "Business email",
  "contact.phone": "Phone",
  "contact.whatsapp": "WhatsApp number (digits, international format)",
  "contact.address": "Office address",
  "contact.hours": "Opening hours",
  "social.facebook": "Facebook URL",
  "social.instagram": "Instagram URL",
  "home.hero_eyebrow": "Home — hero eyebrow",
  "home.hero_title": "Home — hero title",
  "home.hero_subtitle": "Home — hero subtitle",
  "home.hero_image": "Home — hero image URL (Cloudinary)",
};

export function SettingsForm() {
  const toast = useToast();
  const [rows, setRows] = useState<Setting[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [newKey, setNewKey] = useState("");

  useEffect(() => {
    adminApi<Setting[]>("/settings").then(({ data }) => setRows(data)).catch((e) => toast("error", e.message));
  }, [toast]);

  async function save() {
    if (!rows) return;
    setSaving(true);
    try {
      const { data } = await adminApi<Setting[]>("/settings", {
        method: "PATCH",
        json: { settings: rows.map((r) => ({ key: r.settingKey, value: r.settingValue, isPublic: r.isPublic })) },
      });
      setRows(data);
      toast("success", "Settings saved — the website updates immediately");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (!rows) return <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted" />;

  return (
    <>
      <PageHeader title="Website settings" description="Contact details and home page copy. Private settings are never exposed by the public API." actions={<Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>} />
      <Card className="divide-y divide-line">
        {rows.map((r, i) => (
          <div key={r.settingKey} className="grid gap-3 p-5 sm:grid-cols-[260px_1fr_auto] sm:items-center">
            <div>
              <p className="text-sm font-semibold text-navy">{LABELS[r.settingKey] ?? r.settingKey}</p>
              <code className="text-xs text-muted">{r.settingKey}</code>
            </div>
            {r.settingValue.length > 80 || r.settingKey.endsWith("subtitle") ? (
              <textarea className="field-input" rows={2} value={r.settingValue} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, settingValue: e.target.value } : x)))} />
            ) : (
              <input className="field-input" value={r.settingValue} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, settingValue: e.target.value } : x)))} />
            )}
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" className="accent-orange" checked={r.isPublic} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, isPublic: e.target.checked } : x)))} />
              Public
            </label>
          </div>
        ))}
        <div className="flex gap-2 p-5">
          <input className="field-input max-w-xs py-2 font-mono" placeholder="new.setting_key" value={newKey} onChange={(e) => setNewKey(e.target.value.toLowerCase())} />
          <Button
            variant="subtle"
            size="sm"
            type="button"
            disabled={!/^[a-z0-9_.]+$/.test(newKey) || rows.some((r) => r.settingKey === newKey)}
            onClick={() => { setRows([...rows, { settingKey: newKey, settingValue: "", isPublic: true }]); setNewKey(""); }}
          >
            <Plus className="size-4" /> Add setting
          </Button>
        </div>
      </Card>
    </>
  );
}
