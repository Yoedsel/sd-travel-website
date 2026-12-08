"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { cn, slugify } from "@/lib/utils";
import { useToast } from "./ui";

export function Field({ label, error, hint, children, className }: { label: string; error?: string[]; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="field-label">{label}</label>
      {children}
      {hint && !error?.length && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error?.[0] && <p className="field-error">{error[0]}</p>}
    </div>
  );
}

/** Slug input with a "generate from title" helper. */
export function SlugInput({ value, onChange, source }: { value: string; onChange: (v: string) => void; source: string }) {
  return (
    <div className="flex gap-2">
      <input className="field-input font-mono" value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => onChange(slugify(source))} className="shrink-0 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-navy hover:border-navy/40">
        Generate
      </button>
    </div>
  );
}

/** Editable ordered list of strings (highlights, inclusions…). */
export function ListEditor({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...value, v]);
    setDraft("");
  };
  const move = (i: number, dir: -1 | 1) => {
    const next = [...value];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={`${item}-${i}`} className="flex items-center gap-2">
          <input className="field-input py-2" value={item} onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))} />
          <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="p-1.5 text-muted disabled:opacity-30" aria-label="Move up"><ArrowUp className="size-4" /></button>
          <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="p-1.5 text-muted disabled:opacity-30" aria-label="Move down"><ArrowDown className="size-4" /></button>
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="p-1.5 text-orange-dark" aria-label="Remove"><Trash2 className="size-4" /></button>
        </div>
      ))}
      <div className="flex gap-2">
        <input
          className="field-input py-2"
          value={draft}
          placeholder={placeholder ?? "Add item and press Enter"}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-xl bg-navy px-3 text-white" aria-label="Add"><Plus className="size-4" /></button>
      </div>
    </div>
  );
}

type Signature = { cloudName: string; apiKey: string; folder: string; timestamp: number; signature: string };

/** Uploads a file straight to Cloudinary using a server-issued signature. Returns the secure URL. */
export async function uploadToCloudinary(file: File, folder: string) {
  const { data: sig } = await adminApi<Signature>("/uploads/sign", { method: "POST", json: { folder } });
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("folder", sig.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Upload failed");
  const json = (await res.json()) as { secure_url: string };
  return json.secure_url;
}

/** Image URL field with preview and optional Cloudinary upload. */
export function ImageField({ value, onChange, folder = "general" }: { value: string | null; onChange: (v: string | null) => void; folder?: string }) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("error", "Please choose an image file");
    if (file.size > 10 * 1024 * 1024) return toast("error", "Images must be under 10 MB");
    setUploading(true);
    try {
      onChange(await uploadToCloudinary(file, folder));
      toast("success", "Image uploaded");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex gap-3">
      <div className={cn("relative size-20 shrink-0 overflow-hidden rounded-xl border border-line", !value && "pattern-dzong")}>
        {/* Plain <img>: the preview may point at any URL the editor pastes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img src={value} alt="" className="absolute inset-0 size-full object-cover" />}
      </div>
      <div className="flex-1 space-y-2">
        <input className="field-input py-2" placeholder="https://res.cloudinary.com/… or /images/…" value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} />
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 text-xs font-semibold text-navy hover:text-orange disabled:opacity-50">
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {uploading ? "Uploading…" : "Upload image"}
        </button>
      </div>
    </div>
  );
}

/** Checkbox list for many-to-many links (destinations, experiences). */
export function MultiCheck({ options, value, onChange }: { options: { id: string; name: string; status?: string }[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid max-h-56 gap-1 overflow-y-auto rounded-xl border border-line bg-white p-3 sm:grid-cols-2">
      {options.map((o) => (
        <label key={o.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-ivory">
          <input
            type="checkbox"
            className="accent-orange"
            checked={value.includes(o.id)}
            onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((v) => v !== o.id))}
          />
          {o.name}
          {o.status && o.status !== "PUBLISHED" && <span className="text-xs text-muted">({o.status.toLowerCase()})</span>}
        </label>
      ))}
      {options.length === 0 && <p className="text-sm text-muted">Nothing to select yet.</p>}
    </div>
  );
}
